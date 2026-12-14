import { modes, validLink, validOccupation, type Service } from './model'

export type Errors = Record<string, string>
export type SectionProps = {
  data: Service
  change: (patch: Partial<Service>) => void
  readOnly: boolean
  errors: Errors
}

export function validate(data: Service) {
  const errors: Errors[] = [{}, {}, {}, {}]
  const [basic, planned, team, log] = errors
  const https = 'Ingresa un enlace HTTPS válido.'
  if (!data.name.trim()) basic.name = 'Escribe el nombre del servicio.'
  if (!data.type) basic.type = 'Selecciona el tipo de servicio.'
  for (const key of ['annex', 'businessId'] as const) {
    if (data[key] && !/^[\p{L}\p{N}]{1,100}$/u.test(data[key])) basic[key] = 'Usa solo letras y números.'
  }
  for (const key of ['folder', 'status'] as const) {
    if (data[key] && !validLink(data[key])) basic[key] = https
  }
  const seen = new Set<string>()
  data.participants.forEach(({ staff, date, role }, i) => {
    if (!staff) basic['staff-' + i] = 'Selecciona una persona.'
    else if (seen.has(role + staff)) basic['staff-' + i] = 'La persona ya tiene este rol.'
    if (!date) basic['assigned-' + i] = 'Ingresa la fecha de asignación.'
    seen.add(role + staff)
  })
  if (data.effort && !/^\d{1,4}$/.test(data.effort)) planned.effort = 'Ingresa de 0 a 9999 horas enteras.'
  data.milestones.forEach(({ start, end }, i) => {
    if (start && end && end < start) planned['end-' + i] = 'El fin debe ser igual o posterior al inicio.'
  })
  data.team.forEach((member, i) => {
    for (const mode of modes) for (const [day, value] of Object.entries(member.days[mode])) {
      if (!validOccupation(value)) team[`cell-${i}-${mode}-${day}`] = 'Usa de 1 a 24 horas o un código de ocupación.'
    }
  })
  for (const row of data.log) {
    if (row.at != null && (!Number.isSafeInteger(row.at) || row.at < 0 || row.at >= 253402300800000 || row.date)) {
      log['date-' + row.code] = 'Revisa la fecha y hora.'
    }
    if (row.email && !validLink(row.email)) log['email-' + row.code] = https
    if (row.video && !validLink(row.video)) log['video-' + row.code] = https
  }
  return errors
}
