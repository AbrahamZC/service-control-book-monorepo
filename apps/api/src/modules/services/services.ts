import { randomUUID } from 'node:crypto'
import { Prisma } from '../../generated/prisma/client.js'
import { RequestError } from '../../http.js'
import type { Database } from '../auth/sessions.js'
import { getLookups, iso } from '../lookups/lookups.js'
import { milestones, validate } from './validate.js'

const missing = () => new RequestError(404, 'not_found')
const pageSize = 5

function involved(staff: string[]): Prisma.ServiceWhereInput {
  return {
    OR: [
      { createdBy: { in: staff } },
      { participants: { some: { staffId: { in: staff } } } },
      { assignments: { some: { staffId: { in: staff } } } },
    ],
  }
}

async function denied(db: Prisma.TransactionClient, id: string): Promise<never> {
  if (!await db.service.count({ where: { id, deletedAt: null } })) throw missing()
  throw new RequestError(403, 'access_denied')
}

function filterDate(value: string | null) {
  if (!value) return
  const date = new Date(value + 'T00:00:00Z')
  if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(date.getTime()) || iso(date) !== value) {
    throw new RequestError(400, 'invalid_date')
  }
  return date
}

function period(from?: Date, to?: Date): Prisma.ServiceWhereInput {
  if (!from && !to) return {}
  if (from && to && from > to) throw new RequestError(400, 'invalid_date')
  const range = { gte: from, lte: to, not: null }
  // Primer inicio y último fin, incluyendo los límites. Sin hitos se usa el día de alta en CDMX.
  const midnight = (date: Date, days: number) => new Date(date.getTime() + (days * 24 + 6) * 3600000)
  return { OR: [
    { milestones: { some: { startsOn: range }, none: from ? { startsOn: { lt: from } } : undefined } },
    { milestones: { some: { endsOn: range }, none: to ? { endsOn: { gt: to } } : undefined } },
    {
      milestones: { none: { OR: [{ startsOn: { not: null } }, { endsOn: { not: null } }] } },
      createdAt: { gte: from && midnight(from, 0), lt: to && midnight(to, 1) },
    },
  ] }
}

export async function list(db: Database, params: URLSearchParams, staffId: string) {
  const page = Number(params.get('page') ?? 1)
  if (!Number.isInteger(page) || page < 1 || page > 1_000_000) throw new RequestError(400, 'invalid_page')
  const code = params.get('code')?.trim()
  if (params.has('code') && (!code || !/^[\p{L}\p{N}]{1,100}$/u.test(code))) throw new RequestError(400, 'invalid_code')
  const staff = code ? [] : params.getAll('staff')
  if (staff.some(value => !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value))) {
    throw new RequestError(400, 'invalid_staff')
  }
  const where: Prisma.ServiceWhereInput = code ? {
    deletedAt: null, businessId: { equals: code, mode: 'insensitive' },
  } : {
    deletedAt: null, AND: [staff.length ? involved(staff) : {}, period(filterDate(params.get('from')), filterDate(params.get('to')))],
  }
  const [total, rows] = await Promise.all([
    db.service.count({ where }),
    db.service.findMany({
      where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * pageSize, take: pageSize,
      select: {
        id: true, name: true, businessId: true, serviceType: true, type: { select: { label: true } },
        budgetMxn: true, plannedHours: true, _count: { select: { assignments: true } },
        createdBy: true, participants: { where: { staffId }, select: { staffId: true } },
        assignments: { where: { staffId }, select: { staffId: true } },
      },
    }),
  ])
  return {
    page, pageSize, total,
    items: rows.map(row => ({
      id: row.id, name: row.name, businessId: row.businessId ?? '', type: row.serviceType,
      typeLabel: row.type?.label, budget: row.budgetMxn?.toFixed(2) ?? '', effort: row.plannedHours?.toString() ?? '',
      teamSize: row._count.assignments,
      canManage: row.createdBy === staffId || row.participants.length > 0 || row.assignments.length > 0,
    })),
  }
}

export async function detail(db: Database, id: string, staffId: string) {
  const row = await db.service.findFirst({
    where: { id, deletedAt: null },
    include: {
      milestones: true, participants: { orderBy: [{ roleCode: 'asc' }, { assignedOn: 'asc' }] },
      entries: true, assignments: { include: { occupations: true }, orderBy: { id: 'asc' } },
    },
  })
  if (!row) throw missing()
  const events = await db.catalog.findMany({ where: { kind: 'event' }, orderBy: { position: 'asc' } })
  let plan = new Prisma.Decimal(0)
  let real = new Prisma.Decimal(0)
  const team = row.assignments.map(assignment => {
    const days: Record<'Plan' | 'Real', Record<string, string>> = { Plan: {}, Real: {} }
    const hours = { Plan: 0, Real: 0 }
    for (const cell of assignment.occupations) {
      const mode = cell.mode === 'PLAN' ? 'Plan' : 'Real'
      days[mode][iso(cell.workDate)] = cell.code
      hours[mode] += Number(cell.code) || 0
    }
    const planned = assignment.hourlyRateMxn.times(hours.Plan)
    const actual = assignment.hourlyRateMxn.times(hours.Real)
    plan = plan.plus(planned)
    real = real.plus(actual)
    return {
      staff: assignment.staffId, profile: assignment.profileCode, rate: assignment.hourlyRateMxn.toNumber(),
      days, costs: { Plan: planned.toFixed(2), Real: actual.toFixed(2) },
    }
  })
  return {
    id, name: row.name, type: row.serviceType, businessId: row.businessId ?? '', annex: row.annex ?? '',
    canManage: row.createdBy === staffId || row.participants.some(p => p.staffId === staffId)
      || row.assignments.some(p => p.staffId === staffId),
    folder: row.folderUrl ?? '', status: row.statusUrl ?? '',
    budget: row.budgetMxn?.toFixed(2) ?? '', effort: row.plannedHours?.toString() ?? '',
    participants: row.participants.map(item => ({
      staff: item.staffId, role: item.roleCode, date: iso(item.assignedOn),
    })),
    milestones: milestones.map(name => {
      const item = row.milestones.find(entry => entry.milestone === name)
      return { name, start: iso(item?.startsOn ?? null), end: iso(item?.endsOn ?? null) }
    }),
    team, totals: { Plan: plan.toFixed(2), Real: real.toFixed(2) },
    log: events.map(({ code }) => {
      const item = row.entries.find(entry => entry.eventCode === code)
      return { code, at: item?.occurredAt?.getTime() ?? null, date: iso(item?.occurredOn ?? null), email: item?.evidenceUrl1 ?? '', video: item?.evidenceUrl2 ?? '' }
    }),
  }
}

export type CreatedService = {
  id: string
  name: string
  businessId: string | null
  typeLabel: string
  createdAt: Date
}

export async function save(db: Database, input: unknown, staffId: string, id?: string) {
  try {
    return await db.$transaction(async tx => {
      if (id && !await tx.service.count({ where: { id, deletedAt: null, ...involved([staffId]) } })) {
        return denied(tx, id)
      }
      const { service, typeLabel, participants, schedule, team, log } = validate(input, await getLookups(tx), !!id)
      const serviceId = id ?? randomUUID()
      let created: CreatedService | undefined
      if (service.businessId) {
        const existing = await tx.service.findUnique({ where: { businessId: service.businessId }, select: { id: true } })
        if (existing && existing.id !== serviceId) throw new RequestError(409, 'duplicate_id', 'businessId')
      }
      if (id) {
        // La actualización bloquea la fila antes de reemplazar el detalle o competir con una baja.
        const updated = await tx.service.updateMany({ where: { id, deletedAt: null, ...involved([staffId]) }, data: service })
        if (!updated.count) return denied(tx, id)
        await tx.serviceParticipant.deleteMany({ where: { serviceId } })
        await tx.serviceMilestone.deleteMany({ where: { serviceId } })
        await tx.serviceLog.deleteMany({ where: { serviceId } })
      } else {
        const row = await tx.service.create({
          data: { id: serviceId, createdBy: staffId, ...service },
          select: { id: true, name: true, businessId: true, createdAt: true },
        })
        created = { ...row, typeLabel }
      }
      if (participants.length) await tx.serviceParticipant.createMany({ data: participants.map(p => ({ serviceId, ...p })) })
      if (schedule.length) await tx.serviceMilestone.createMany({ data: schedule.map(m => ({ serviceId, ...m })) })
      if (log.length) await tx.serviceLog.createMany({ data: log.map(event => ({ serviceId, ...event })) })

      // Reutilizar la asignación original conserva la tarifa histórica incluso si cambia el perfil.
      const previous = id ? await tx.teamAssignment.findMany({ where: { serviceId } }) : []
      const remaining = new Map(previous.map(item => [item.staffId + ':' + item.profileCode, item.id]))
      const additions: Prisma.TeamAssignmentCreateManyInput[] = []
      const cells: Prisma.OccupationCreateManyInput[] = []
      for (const { occupations, ...member } of team) {
        const key = member.staffId + ':' + member.profileCode
        const assignmentId = remaining.get(key) ?? randomUUID()
        if (!remaining.delete(key)) additions.push({ id: assignmentId, serviceId, ...member })
        for (const cell of occupations) cells.push({ assignmentId, ...cell })
      }
      if (previous.length) await tx.occupation.deleteMany({ where: { assignmentId: { in: previous.map(item => item.id) } } })
      if (remaining.size) await tx.teamAssignment.deleteMany({ where: { serviceId, id: { in: [...remaining.values()] } } })
      if (additions.length) await tx.teamAssignment.createMany({ data: additions })
      if (cells.length) await tx.occupation.createMany({ data: cells })
      return { id: serviceId, created }
    }, { timeout: 15000 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new RequestError(409, 'duplicate_id', 'businessId')
    }
    throw error
  }
}

export async function remove(db: Database, id: string, staffId: string) {
  const result = await db.service.updateMany({
    where: { id, deletedAt: null, ...involved([staffId]) }, data: { deletedAt: new Date() },
  })
  if (!result.count) return denied(db, id)
}
