import { emptyService, optionLabel, type Lookups, type Service } from './model'
import { validate } from './validation'

export function portable(service: Service) {
  const { name, type, businessId, annex, folder, status, budget, effort, milestones } = service
  return {
    format: 'scbgapsi', version: 1,
    service: {
      name, type, businessId, annex, folder, status, budget, effort,
      participants: service.participants.map(({ staff, role, date }) => ({ staff, role, date })),
      milestones, team: service.team.map(({ staff, profile, rate, days }) => ({ staff, profile, rate, days })),
      log: service.log.filter(row => row.at != null || row.date || row.email || row.video),
    },
  }
}

export class FileIssue extends Error {}
export function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new FileIssue(message)
}
function record(value: unknown): Record<string, unknown> {
  ensure(value && typeof value === 'object' && !Array.isArray(value), 'Estructura de archivo incorrecta.')
  return value as Record<string, unknown>
}
function string(value: unknown) {
  ensure(typeof value === 'string' && !/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(value), 'Se encontró un campo de texto inválido.')
  return value.trim()
}
function day(value: unknown) {
  const text = string(value)
  const ms = Date.parse(text + 'T00:00:00Z')
  ensure(!text || (/^\d{4}-\d\d-\d\d$/.test(text) && !text.startsWith('0000') && Number.isFinite(ms)
    && new Date(ms).toISOString().slice(0, 10) === text), 'Fecha no válida. Usa AAAA-MM-DD.')
  return text
}

export function parseDraft(input: unknown, lookups: Lookups) {
  const file = record(input)
  ensure(file.format === 'scbgapsi' && file.version === 1, 'Formato o versión de SCB no compatible.')
  const source = record(file.service)
  const draft = emptyService(lookups)
  for (const key of ['name', 'type', 'businessId', 'annex', 'folder', 'status', 'budget', 'effort'] as const) {
    draft[key] = string(source[key])
  }
  ensure(optionLabel(lookups.serviceTypes, draft.type), 'Tipo de servicio desconocido.')
  ensure(!draft.budget || /^\d{1,13}(\.\d{1,2})?$/.test(draft.budget), 'Presupuesto inválido.')
  ensure(draft.folder.length <= 200 && draft.status.length <= 100, 'Revisa la longitud de los enlaces del servicio.')
  const seen = new Set<string>()
  function unique(key: string) {
    ensure(!seen.has(key), 'Hay filas duplicadas en el archivo.')
    seen.add(key)
  }
  function rows(key: string) {
    const values = source[key]
    ensure(Array.isArray(values), 'Falta la lista ' + key + ' o tiene un formato incorrecto.')
    return values.map(record)
  }
  function person(value: unknown) {
    const staff = string(value)
    ensure(optionLabel(lookups.staff, staff), 'Hay una persona ausente o inactiva en Staff.')
    return staff
  }
  draft.participants = rows('participants').map(row => {
    const staff = person(row.staff)
    const role = string(row.role)
    ensure(optionLabel(lookups.roles, role), 'Rol desconocido.')
    unique('role:' + role + staff)
    return { staff, role, date: day(row.date) }
  })
  for (const row of rows('milestones')) {
    const item = draft.milestones.find(m => m.name === row.name)
    ensure(item, 'Hito desconocido.')
    unique('milestone:' + item.name)
    item.start = day(row.start)
    item.end = day(row.end)
  }
  draft.team = rows('team').map(row => {
    const staff = person(row.staff)
    const profile = lookups.profiles.find(p => p.value === row.profile)
    ensure(profile, 'Perfil de equipo desconocido.')
    unique('team:' + profile.value + staff)
    const days = record(row.days)
    function cells(value: unknown) {
      const result: Record<string, string> = {}
      for (const [key, code] of Object.entries(record(value))) {
        ensure(key && day(key) === key && typeof code === 'string' && optionLabel(lookups.occupations, code),
          'Fecha u ocupación de Equipo inválida.')
        result[key] = code
      }
      return result
    }
    return { staff, profile: profile.value, rate: profile.rate, days: { Plan: cells(days.Plan), Real: cells(days.Real) } }
  })
  for (const row of rows('log')) {
    const item = draft.log.find(l => l.code === row.code)
    ensure(item, 'Evento de bitácora desconocido.')
    unique('event:' + item.code)
    const at = row.at
    item.date = day(row.date)
    ensure(at === null || (typeof at === 'number' && Number.isSafeInteger(at) && at >= 0 && at < 253402300800000 && !item.date),
      'Instante de bitácora inválido.')
    item.at = at
    item.email = string(row.email)
    item.video = string(row.video)
  }
  const issue = validate(draft).flatMap(section => Object.values(section))[0]
  ensure(!issue, issue)
  ensure(new Blob([JSON.stringify(draft)]).size <= 2 * 1024 * 1024, 'El servicio supera los 2 MB admitidos por la API.')
  return draft
}

export async function readService(file: File, lookups: Lookups) {
  const excel = /\.xlsx$/i.test(file.name)
  ensure(excel || /\.scbgapsi$/i.test(file.name), 'Selecciona un archivo .scbgapsi o .xlsx exportado por SCB.')
  ensure(file.size && file.size <= 8 * 1024 * 1024, 'El archivo está vacío o supera los 8 MB.')
  try {
    const data = excel ? await (await import('./excel')).readWorkbook(file, lookups)
      : JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()))
    return parseDraft(data, lookups)
  } catch (error) {
    if (error instanceof FileIssue) throw error
    throw new FileIssue('Archivo dañado o incompatible. Usa la plantilla exportada por SCB.')
  }
}

export async function downloadService(data: Service, lookups: Lookups, excel: boolean) {
  const blob = excel ? await (await import('./excel')).writeWorkbook(data, lookups)
    : new Blob([JSON.stringify(portable(data), null, 2)], { type: 'application/json' })
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(blob)
  anchor.download = 'SCB-' + (data.businessId || data.id) + (excel ? '.xlsx' : '.scbgapsi')
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(anchor.href), 30000)
}
