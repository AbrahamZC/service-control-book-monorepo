import type { Option } from '../../design-system/components'

export const milestones = ['Definiciones', 'Desarrollos', 'SIT', 'UAT', 'GoLive']
export const modes = ['Plan', 'Real'] as const
export type Mode = typeof modes[number]
export type Assignment = {
  staff: string
  profile: string
  rate: number
  costs?: Costs
  days: Record<Mode, Record<string, string>>
}
type Costs = Record<Mode, string>
export type Lookups = {
  serviceTypes: Option[]
  roles: Option[]
  events: Option[]
  occupations: Option[]
  staff: Option[]
  profiles: (Option & { rate: number })[]
  holidays: { date: string; label: string }[]
}

export type Service = {
  id: string
  canManage: boolean
  totals?: Costs
  name: string
  type: string
  businessId: string
  annex: string
  folder: string
  status: string
  participants: { id?: string; role: string; staff: string; date: string }[]
  budget: string
  effort: string
  milestones: { name: string; start: string; end: string }[]
  team: Assignment[]
  log: { code: string; date: string; at: number | null; email: string; video: string }[]
}

export function emptyService(lookups: Lookups): Service {
  return {
    id: '', canManage: true, name: '', type: '', businessId: '', annex: '', folder: '', status: '',
    participants: [], budget: '', effort: '', team: [],
    milestones: milestones.map(name => ({ name, start: '', end: '' })),
    log: lookups.events.map(({ value: code }) => ({ code, date: '', at: null, email: '', video: '' })),
  }
}

export function optionLabel(options: Option[], value: string) {
  return options.find(option => option.value === value)?.label ?? ''
}

export function replaceAt<T>(rows: T[], index: number, patch: Partial<T>) {
  return rows.map((row, i) => i === index ? { ...row, ...patch } : row)
}

const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
export function money(amount: number) {
  return currency.format(amount)
}

export function validOccupation(value: string) {
  return !value || /^(?:[1-9]|1\d|2[0-4])$/.test(value) || /^(INC|COM|VAC|AUS|FES)$/.test(value)
}

// Vista previa en centavos para la etapa 5. La API calculará los importes definitivos.
export function costInCents(member: Assignment, mode: Mode) {
  const hours = Object.values(member.days[mode]).reduce((sum, cell) =>
    sum + (validOccupation(cell) ? Number(cell) || 0 : 0), 0)
  return hours * Math.round(member.rate * 100)
}

const mexico = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City' })
export const todayInMexico = () => mexico.format(new Date())

export function monthOf(service: Service) {
  const firstDay = service.team.flatMap(({ days }) => [...Object.keys(days.Plan), ...Object.keys(days.Real)]).sort()[0]
  const start = firstDay || service.milestones.find(row => row.start)?.start
  if (start) return start.slice(0, 7)
  return todayInMexico().slice(0, 7)
}

export type Summary = Pick<Service, 'id' | 'name' | 'type' | 'businessId' | 'budget' | 'effort' | 'canManage'> & {
  typeLabel: string
  teamSize: number
}
export type ServiceList = { items: Summary[]; page: number; pageSize: number; total: number }

export function validLink(value: string) {
  return /^https:\/\/[^/\s\\]/i.test(value) && !/[\s\\]/.test(value) && URL.canParse(value) && !!new URL(value).hostname
}
