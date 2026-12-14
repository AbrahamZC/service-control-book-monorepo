import { RequestError } from '../../http.js'
import type { Lookups } from '../lookups/lookups.js'

export const milestones = ['Definiciones', 'Desarrollos', 'SIT', 'UAT', 'GoLive']
type Row = Record<string, unknown>

function check(condition: unknown, field: string): asserts condition {
  if (!condition) throw new RequestError(422, 'invalid_field', field)
}

function object(value: unknown, field: string): Row {
  check(value && typeof value === 'object' && !Array.isArray(value), field)
  return value as Row
}

function text(value: unknown, field: string) {
  if (value === undefined || value === null) return ''
  check(typeof value === 'string', field)
  return value.trim()
}

function date(value: unknown, field: string) {
  const raw = text(value, field)
  if (!raw) return null
  const result = new Date(raw + 'T00:00:00Z')
  check(/^\d{4}-\d\d-\d\d$/.test(raw) && !raw.startsWith('0000') && Number.isFinite(result.getTime())
    && result.toISOString().slice(0, 10) === raw, field)
  return result
}

function link(value: unknown, field: string, max = Infinity) {
  const raw = text(value, field)
  if (!raw) return null
  check(raw.length <= max && /^https:\/\/[^/\s\\]/i.test(raw) && !/[\s\\]/.test(raw)
    && URL.canParse(raw) && new URL(raw).hostname, field)
  return raw
}

function reference(value: unknown, field: string) {
  const raw = text(value, field)
  check(!raw || /^[\p{L}\p{N}]{1,100}$/u.test(raw), field)
  return raw || null
}

export function validate(input: unknown, lookups: Lookups, editing: boolean) {
  const data = object(input, 'service')
  const name = text(data.name, 'name')
  const serviceType = text(data.type, 'type')
  check(name, 'name')
  const type = lookups.serviceTypes.find(item => item.value === serviceType)
  check(type, 'type')
  const budget = text(data.budget, 'budget')
  const effort = text(data.effort, 'effort')
  check(!budget || /^\d{1,13}(\.\d{1,2})?$/.test(budget), 'budget')
  check(!effort || /^\d{1,4}$/.test(effort), 'effort')
  const service = {
    name, serviceType, annex: reference(data.annex, 'annex'), businessId: reference(data.businessId, 'businessId'),
    folderUrl: link(data.folder, 'folder', 200), statusUrl: link(data.status, 'status', 100),
    plannedHours: effort ? Number(effort) : null, budgetMxn: budget || null,
  }

  function rows(key: string) {
    const list = data[key]
    if (list === undefined && !editing) return []
    check(Array.isArray(list), key)
    return list.map(row => object(row, key))
  }
  const staff = new Set(lookups.staff.map(row => row.value))
  const seen = new Set<string>()
  function unique(key: string, field: string) {
    check(!seen.has(key), field)
    seen.add(key)
  }
  const participants = rows('participants').map((row, i) => {
    const field = 'staff-' + i
    const staffId = text(row.staff, field)
    const roleCode = text(row.role, field)
    check(staff.has(staffId) && lookups.roles.some(role => role.value === roleCode), field)
    unique('role-' + roleCode + staffId, field)
    const assignedOn = date(row.date, 'assigned-' + i)
    check(assignedOn, 'assigned-' + i)
    return { staffId, roleCode, assignedOn }
  })
  const schedule = rows('milestones').flatMap((row, i) => {
    const milestone = text(row.name, 'milestones')
    check(milestones.includes(milestone), 'milestones')
    unique('milestone-' + milestone, 'end-' + i)
    const startsOn = date(row.start, 'start-' + i)
    const endsOn = date(row.end, 'end-' + i)
    check(!startsOn || !endsOn || startsOn <= endsOn, 'end-' + i)
    return startsOn || endsOn ? [{ milestone, startsOn, endsOn }] : []
  })
  const validCodes = new Set(lookups.occupations.map(item => item.value))
  const team = rows('team').map(row => {
    const staffId = text(row.staff, 'team')
    const profileCode = text(row.profile, 'team')
    const profile = lookups.profiles.find(item => item.value === profileCode)
    check(staff.has(staffId) && profile, 'team')
    unique('profile-' + profileCode + staffId, 'team')
    const days = object(row.days, 'team')
    const occupations = ['Plan', 'Real'].flatMap(mode =>
      Object.entries(object(days[mode], 'team')).map(([key, code]) => {
        const workDate = date(key, 'team')
        check(workDate && key === key.trim() && typeof code === 'string' && validCodes.has(code), 'team')
        return { workDate, mode: mode.toUpperCase(), code }
      }))
    return { staffId, profileCode, hourlyRateMxn: profile.rate, occupations }
  })
  const log = rows('log').flatMap(row => {
    const eventCode = text(row.code, 'log')
    check(lookups.events.some(event => event.value === eventCode), 'log')
    unique('log-' + eventCode, 'log')
    const occurredOn = date(row.date, 'date-' + eventCode)
    const evidenceUrl1 = link(row.email, 'email-' + eventCode)
    const evidenceUrl2 = link(row.video, 'video-' + eventCode)
    const at = row.at
    check(at == null || (typeof at === 'number' && Number.isSafeInteger(at) && at >= 0 && at < 253402300800000 && !occurredOn), 'date-' + eventCode)
    const occurredAt = at != null ? new Date(at) : !occurredOn && (evidenceUrl1 || evidenceUrl2) ? new Date() : null
    return occurredOn || occurredAt ? [{ eventCode, occurredOn, occurredAt, evidenceUrl1, evidenceUrl2 }] : []
  })
  return { service, typeLabel: type.label, participants, schedule, team, log }
}
