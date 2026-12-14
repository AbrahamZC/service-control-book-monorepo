import { emptyService, modes, optionLabel, todayInMexico, type Lookups, type Service } from './model'
import { formatInstant } from './instant'
import { ensure, portable } from './exchange'
import { readSheet, sheet, type Style } from './xlsx'

const dayMs = 86400000
const serial = (date: string) => date ? Date.parse(date) / dayMs + 25569 : ''
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const marker = 'SCBGAPSI/1'
const invalid = 'El libro no corresponde a la plantilla SCB v1 o se modificó su estructura.'

function calendar(service: Service, lookups: Lookups) {
  const dates = [
    ...service.milestones.flatMap(m => [m.start, m.end]),
    ...service.team.flatMap(p => modes.flatMap(mode => Object.keys(p.days[mode]))),
  ].filter(Boolean).sort()
  const start = Date.parse((dates[0] || todayInMexico()).slice(0, 7) + '-01')
  const end = new Date((dates.at(-1) || todayInMexico()).slice(0, 7) + '-01')
  end.setUTCMonth(end.getUTCMonth() + 1)
  const length = (end.getTime() - start) / dayMs
  ensure(length <= 16352 && length * (service.team.length * 2 + 7) <= 225000,
    'El calendario es demasiado grande para esta plantilla. Exporta como .scbgapsi.')
  const holidays = new Set(lookups.holidays.map(h => h.date))
  return Array.from({ length }, (_, i) => {
    const ms = start + i * dayMs
    const date = iso(ms)
    const weekday = new Date(ms).getUTCDay()
    return { date, column: 33 + i, letter: 'DLMMJVS'[weekday], holiday: holidays.has(date), weekend: !weekday || weekday === 6 }
  })
}

export function writeWorkbook(service: Service, lookups: Lookups) {
  const { put, save } = sheet()
  const days = calendar(service, lookups)
  const data = portable(service).service
  const plan = 10 + data.participants.length
  const team = plan + 7
  const log = team + 2 * data.team.length + 3
  const month = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const staff = (id: string) => optionLabel(lookups.staff, id) || 'Persona inactiva'
  put(1, 1, marker)
  put(2, 1, data.participants.length)
  put(3, 1, data.team.length)
  put(4, 1, data.log.length)
  put(5, 1, days.length)
  put(1, 2, 'S.C.B.  - ', 'title', 14, 4)
  put(1, 16, '{', 'brace', 2, 4)
  put(1, 18, days[0].date.slice(0, 4), 'year', 7, 4)
  put(1, 25, '}', 'brace', 2, 4)
  put(1, 27, '', 'black', 6, 4)
  for (const { date, column, weekend, holiday, letter } of days) {
    if (date.endsWith('-01')) {
      const end = new Date(date)
      end.setUTCMonth(end.getUTCMonth() + 1, 0)
      put(1, column, month.format(end).toUpperCase(), 'month', end.getUTCDate(), 2)
    }
    put(3, column, letter, weekend ? 'weekend' : 'week')
    put(4, column, serial(date), holiday ? 'holiday' : weekend ? 'dayOff' : 'day')
  }
  put(5, 2, 'INFORMACIÓN BÁSICA', 'section', 31)
  put(6, 2, 'Nombre del servicio', 'label', 16)
  put(6, 18, 'Tipo', 'label', 5)
  put(6, 23, 'ID de negocio', 'label', 6)
  put(6, 29, 'Anexo', 'label', 4)
  put(7, 2, data.name, 'data', 16)
  put(7, 18, data.type, 'data', 5)
  put(7, 23, data.businessId, 'data', 6)
  put(7, 29, data.annex, 'data', 4)
  data.participants.forEach((p, i) => {
    const r = 9 + i
    put(r, 1, p.staff)
    put(r, 2, p.role, 'label', 3)
    put(r, 5, optionLabel(lookups.roles, p.role), 'data', 8)
    put(r, 13, staff(p.staff), 'data', 14)
    put(r, 27, serial(p.date), 'date', 6)
  })
  put(plan, 1, 'PLAN')
  put(plan, 2, 'COSTOS · MXN', 'section', 8)
  put(plan, 10, 'ESFUERZO · H', 'section', 8)
  put(plan, 18, 'PLAN RESUMIDO', 'section', 15)
  for (const c of [2, 10]) {
    put(plan + 1, c, 'Planificado', 'label', 4)
    put(plan + 2, c, 'Ejecutado', 'label', 4)
  }
  put(plan + 1, 6, data.budget ? Number(data.budget) : '', 'money', 4)
  put(plan + 1, 14, data.effort ? Number(data.effort) : '', 'hours', 4)
  put(plan + 4, 2, 'Folder del servicio', 'label', 8)
  put(plan + 4, 10, data.folder, 'link', 8)
  put(plan + 5, 2, 'Liga del estatus', 'label', 8)
  put(plan + 5, 10, data.status, 'link', 8)
  data.milestones.forEach((m, i) => {
    const r = plan + i + 1
    const phase = ('phase' + i) as Style
    put(r, 18, serial(m.start), 'date', 5)
    put(r, 23, serial(m.end), 'date', 5)
    put(r, 28, '', phase)
    put(r, 29, m.name, 'data', 4)
    for (const day of days) {
      const active = m.start && m.end && day.date >= m.start && day.date <= m.end
      if (active || day.weekend || day.holiday)
        put(r, day.column, '', active ? phase : day.holiday ? 'FES' : 'weekend')
    }
  })

  put(team, 1, 'TEAM')
  put(team, 2, 'EQUIPO', 'section', 8)
  put(team, 10, 'Perfil', 'heading', 8)
  put(team, 18, 'Modalidad', 'heading', 4)
  put(team, 22, 'MXN/h', 'heading', 4)
  put(team, 26, 'Horas', 'heading', 3)
  put(team, 29, 'Costo MXN', 'heading', 4)
  let total = 0
  let real = 0
  let executions = false
  data.team.forEach((person, i) => {
    const first = team + 1 + i * 2
    put(first, 1, person.staff)
    put(first, 2, staff(person.staff), 'data', 8, 2)
    put(first, 10, person.profile, 'label', 3, 2)
    put(first, 13, optionLabel(lookups.profiles, person.profile), 'data', 5, 2)
    modes.forEach((mode, j) => {
      const r = first + j
      const cells = person.days[mode]
      const filled = Object.keys(cells).length > 0
      let hours = 0
      for (const d of days) {
        const value = cells[d.date] || ''
        const special = value && !Number(value)
        const style = special ? value as Style : d.holiday ? 'FES' : d.weekend ? 'weekend' : 'work'
        put(r, d.column, Number(value) || value, style)
        hours += Number(value) || 0
      }
      const cents = Math.round(person.rate * 100) * hours
      put(r, 18, mode, 'label', 4)
      put(r, 22, person.rate, 'money', 4)
      put(r, 26, filled ? hours : '', 'hours', 3)
      put(r, 29, filled ? cents / 100 : '', 'money', 4)
      if (mode === 'Real' && filled) { total += cents; real += hours; executions = true }
    })
  })
  put(plan + 2, 6, executions ? total / 100 : '', 'actualMoney', 4)
  put(plan + 2, 14, executions ? real : '', 'actualHours', 4)
  put(log, 1, 'LOG')
  put(log, 2, 'BITÁCORA', 'section', 10)
  put(log, 12, 'Código', 'heading', 3)
  put(log, 15, 'Evento', 'heading', 8)
  put(log, 23, 'Correo', 'heading', 5)
  put(log, 28, 'Video', 'heading', 5)
  data.log.forEach((event, i) => {
    const r = log + i + 1
    put(r, 2, event.at == null ? event.date : formatInstant(event.at, true), 'data', 10)
    put(r, 12, event.code, 'label', 3)
    put(r, 15, optionLabel(lookups.events, event.code).replace(/^Correo y video (de (la )?)?/, ''), 'data', 8)
    put(r, 23, event.email, 'link', 5)
    put(r, 28, event.video, 'link', 5)
  })
  put(log + data.log.length + 1, 1, 'END')
  return save(32 + days.length)
}

function civil(value: string) {
  if (!/^\d+$/.test(value)) return value
  ensure(Number(value) > 60 && Number(value) < 2958466, 'Fecha de Excel no válida.')
  return iso((Number(value) - 25569) * dayMs)
}

function timestamp(value: string) {
  if (!value.includes('GMT')) return { at: null, date: civil(value) }
  const match = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d\.\d{3}) GMT([+-]\d\d:\d\d)$/.exec(value)
  ensure(match && iso(Date.parse(match[1])) === match[1] && !match[2].startsWith('24:'), 'Fecha de bitácora inválida.')
  return { at: Date.parse(match[1] + 'T' + match[2] + match[3]), date: '' }
}

export async function readWorkbook(file: File, lookups: Lookups) {
  const get = await readSheet(file)
  ensure(get(1, 1) === marker, invalid)
  function count(row: number, max: number) {
    const value = get(1, row)
    ensure(/^\d+$/.test(value) && Number(value) <= max, invalid)
    return Number(value)
  }
  const people = count(2, 50000)
  const members = count(3, 5000)
  const events = count(4, 15)
  const length = count(5, 16352)
  const plan = 10 + people
  const team = plan + 7
  const log = team + members * 2 + 3
  ensure(length && length * (members * 2 + 7) <= 225000 && get(1, plan) === 'PLAN' && get(1, team) === 'TEAM' &&
    get(1, log) === 'LOG' && get(1, log + events + 1) === 'END', invalid)
  const data = emptyService(lookups)
  Object.assign(data, { name: get(2, 7), type: get(18, 7), businessId: get(23, 7), annex: get(29, 7),
    folder: get(10, plan + 4), status: get(10, plan + 5), budget: get(6, plan + 1), effort: get(14, plan + 1) })
  for (let r = 9; r < 9 + people; r++) {
    data.participants.push({ staff: get(1, r), role: get(2, r), date: civil(get(27, r)) })
  }
  data.milestones.forEach((m, i) => {
    const r = plan + 1 + i
    ensure(get(29, r) === m.name, invalid)
    m.start = civil(get(18, r))
    m.end = civil(get(23, r))
  })
  const days = Array.from({ length }, (_, i) => civil(get(33 + i, 4)))
  ensure(days.every((day, i) => day && (!i || Date.parse(day) - Date.parse(days[i - 1]) === dayMs)), invalid)
  for (let i = 0; i < members; i++) {
    const r = team + 1 + i * 2
    const cells = (row: number, mode: string) => {
      ensure(get(18, row) === mode, invalid)
      const values: Record<string, string> = {}
      days.forEach((date, j) => {
        const value = get(33 + j, row)
        if (value) values[date] = value
      })
      return values
    }
    data.team.push({ staff: get(1, r), profile: get(10, r), rate: Number(get(22, r)),
      days: { Plan: cells(r, 'Plan'), Real: cells(r + 1, 'Real') } })
  }
  data.log = Array.from({ length: events }, (_, i) => {
    const r = log + 1 + i
    return { code: get(12, r), ...timestamp(get(2, r)), email: get(23, r), video: get(28, r) }
  })
  return { format: 'scbgapsi', version: 1, service: data }
}
