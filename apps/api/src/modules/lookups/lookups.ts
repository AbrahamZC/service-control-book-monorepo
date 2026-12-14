import type { Prisma } from '../../generated/prisma/client.js'

const groups = ['service', 'participation', 'event', 'occupation']
export const iso = (date: Date | null) => date?.toISOString().slice(0, 10) ?? ''

export async function getLookups(db: Prisma.TransactionClient) {
  const catalog = await db.catalog.findMany({ where: { kind: { in: groups } }, orderBy: { position: 'asc' } })
  const staff = await db.staff.findMany({
    where: { active: true }, orderBy: [{ firstNames: 'asc' }, { lastNames: 'asc' }],
    select: { id: true, firstNames: true, lastNames: true },
  })
  const profiles = await db.profile.findMany({ orderBy: { name: 'asc' } })
  const holidays = await db.holiday.findMany({ orderBy: [{ holidayDate: 'asc' }, { description: 'asc' }] })
  const options = (kind: string) => catalog.filter(item => item.kind === kind)
    .map(({ code, label }) => ({ value: code, label }))
  return {
    serviceTypes: options('service'), roles: options('participation'),
    events: options('event'), occupations: options('occupation'),
    staff: staff.map(person => ({ value: person.id, label: person.firstNames + ' ' + person.lastNames })),
    profiles: profiles.map(p => ({ value: p.code, label: p.name, rate: p.hourlyRateMxn.toNumber() })),
    holidays: holidays.map(day => ({ date: iso(day.holidayDate), label: day.description })),
  }
}

export type Lookups = Awaited<ReturnType<typeof getLookups>>
