import { useMemo, useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2, Users } from 'lucide-react'
import { Alert, Autocomplete, Button, Dialog, EmptyState, IconButton, Select } from '../../design-system/components'
import { costInCents, modes, money, optionLabel, replaceAt, validOccupation, type Assignment, type Lookups, type Mode } from './model'
import { useCalendar, shift } from './useCalendar'
import type { SectionProps } from './validation'

const occupationColors = new Map([
  ['COM', 'bg-success-surface text-success'],
  ['VAC', 'bg-vacation-surface text-vacation'],
  ['INC', 'bg-nav-active text-ink'],
  ['AUS', 'bg-error-surface text-error-text'],
  ['FES', 'bg-holiday-surface text-holiday'],
])

const monthFormat = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', timeZone: 'UTC' })

function calendar(month: string, holidays: Lookups['holidays']) {
  return [-2, -1, 0, 1, 2].map(offset => {
    const key = shift(month, offset)
    const first = new Date(key + '-01T00:00:00Z')
    const count = (Date.parse(shift(key, 1) + '-01') - first.getTime()) / 86400000
    const days = Array.from({ length: count }, (_, i) => {
      const date = key + '-' + String(i + 1).padStart(2, '0')
      const day = (first.getUTCDay() + i) % 7
      const holiday = holidays.filter(item => item.date === date).map(item => item.label).join(' · ')
      return { date, holiday, letter: 'DLMMJVS'[day], number: i + 1, weekend: day === 0 || day === 6 }
    })
    const label = monthFormat.format(first)
    return { key, label: label.charAt(0).toUpperCase() + label.slice(1), days }
  })
}

function move(event: KeyboardEvent<HTMLInputElement>) {
  const { key, currentTarget: input } = event
  const cell = input.closest('td')
  const row = cell?.parentElement as HTMLTableRowElement | null
  if (!row || !cell || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(key)) return
  event.preventDefault()
  const delta = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0
  const column = cell.cellIndex + (delta ? 0 : key === 'ArrowLeft' ? -1 : 1)
  const rows = row.closest('table')!.rows
  let index = row.rowIndex + delta
  if (delta && rows[index]?.cells.length === 1) index += delta
  const next = rows[index]?.cells[column]?.querySelector('input')
  next?.focus()
  next?.select()
}

type Props = SectionProps & { original: Assignment[]; lookups: Lookups; month: string; onMonth: (month: string) => void }

export function Team({ data, change, original, lookups, readOnly, month, onMonth }: Props) {
  const [adding, setAdding] = useState(false)
  const [staff, setStaff] = useState('')
  const [profile, setProfile] = useState('')
  const [removing, setRemoving] = useState<number>()
  const months = useMemo(() => calendar(month, lookups.holidays), [month, lookups.holidays])
  const days = months.flatMap(item => item.days)
  const selected = lookups.profiles.find(item => item.value === profile)
  const rate = original.find(item => item.staff === staff && item.profile === profile)?.rate ?? selected?.rate
  const duplicate = data.team.some(item => item.staff === staff && item.profile === profile)
  const person = (member: Assignment) => optionLabel(lookups.staff, member.staff) || 'Persona inactiva'
  const position = (member: Assignment) => optionLabel(lookups.profiles, member.profile)
  const special = lookups.occupations.filter(option => isNaN(Number(option.value)))
  const cost = (member: Assignment, mode: Mode) => readOnly && member.costs
    ? Number(member.costs[mode]) : costInCents(member, mode) / 100
  const total = (mode: Mode) => readOnly && data.totals ? Number(data.totals[mode])
    : data.team.reduce((sum, member) => sum + costInCents(member, mode), 0) / 100

  function add() {
    if (!staff || rate === undefined || duplicate) return
    const member = { staff, profile, rate, days: { Plan: {}, Real: {} } }
    change({ team: [...data.team, member] })
    setAdding(false)
  }

  function setCell(i: number, mode: Mode, date: string, value: string) {
    const days = data.team[i].days
    const cells = { ...days[mode] }
    if (value) cells[date] = value.toUpperCase()
    else delete cells[date]
    change({ team: replaceAt(data.team, i, { days: { ...days, [mode]: cells } }) })
  }

  const { viewport, visible, step, today, goToday } = useCalendar(month, onMonth, !!data.team.length)
  const labels = months.filter(item => visible.includes(item.key)).map(item => item.label)

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Ocupación del equipo</h2>
        {!readOnly && <Button compact variant="secondary" onClick={() => { setStaff(''); setProfile(''); setAdding(true) }}>
          <Plus aria-hidden className="size-icon" />Agregar integrante
        </Button>}
      </div>
      {!data.team.length ? <EmptyState icon={<Users />} title="Sin integrantes">
        {!readOnly && <p className="text-sm">Asigna una persona y un perfil para registrar sus días.</p>}
      </EmptyState> : <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1">
            <IconButton label="Mes anterior" onClick={() => step(-1)}><ChevronLeft /></IconButton>
            <span aria-live="polite" className="text-center text-sm font-semibold">{labels.join(' - ')}</span>
            <IconButton label="Mes siguiente" onClick={() => step(1)}><ChevronRight /></IconButton>
            <Button compact variant="secondary" onClick={goToday}>Hoy</Button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm tabular-nums">
            {modes.map(mode => <div key={mode}>Total {mode} <strong className="text-primary">{money(total(mode))} MXN</strong></div>)}
          </div>
        </div>
        {!readOnly && <div className="grid gap-1 text-xs">
          <p>Escribe de 1 a 24 horas o un código. Usa las flechas para cambiar de celda y Supr para vaciarla.</p>
          <datalist id="occupations">{lookups.occupations.map(item =>
            <option key={item.value} value={item.value}>{item.label}</option>)}</datalist>
        </div>}
        <ul aria-label="Tipos de ocupación" className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
          {special.map(({ value, label }) => <li key={value} className="flex items-center gap-1.5">
            <strong className={`rounded-control px-1.5 py-1 ${occupationColors.get(value) ?? ''}`}>{value}</strong>
            {label}
          </li>)}
        </ul>
        {days.filter(day => day.holiday && visible.includes(day.date.slice(0, 7))).map(day => <p key={day.date} className="text-xs text-warning">
          <strong>Festivo · {shortDate.format(new Date(day.date))}</strong> · {day.holiday}
        </p>)}
        <div ref={viewport} role="region" aria-label="Calendario de ocupación" tabIndex={0}
          className="isolate max-h-[65dvh] overflow-auto rounded-control border border-divider [scroll-padding-left:9rem] [scroll-padding-top:5rem] sm:[scroll-padding-left:14rem]">
          <table className="w-max border-separate border-spacing-0 text-center text-xs tabular-nums">
            <caption className="sr-only">Ocupaciones diarias y costos en MXN para todo el servicio</caption>
            <thead className="sticky top-0 z-10">
              <tr>
                <th rowSpan={2} className="sticky left-0 z-10 w-36 border-r border-b border-divider bg-canvas px-3 text-left sm:w-56">Integrante / perfil</th>
                {months.map(item => <th className="h-9 border-r border-b border-divider bg-primary-soft px-2 text-left text-primary"
                  key={item.key} data-month={item.key} scope="colgroup" colSpan={item.days.length}>
                  <span className="sticky left-38 sm:left-58">{item.label}</span>
                </th>)}
              </tr>
              <tr>{days.map(day => <th key={day.date} data-date={day.date} scope="col"
                aria-current={day.date === today ? 'date' : undefined} tabIndex={day.date === today ? -1 : undefined} title={day.holiday || day.date}
                className={`h-11 border-r border-b border-divider aria-current:inset-ring-2 aria-current:inset-ring-primary ${day.holiday ? 'bg-warning-surface text-warning' : day.weekend ? 'bg-nav-active' : 'bg-canvas'}`}>
                <span className="block font-normal">{day.letter}</span>{day.number}{day.holiday && '*'}
              </th>)}</tr>
            </thead>
            {data.team.map((member, i) => (
              <tbody key={member.staff + member.profile}>
                <tr>
                  <th colSpan={days.length + 1} className="border-b border-divider bg-primary-soft/50 text-left">
                    <div className="sticky left-0 flex w-64 items-center justify-between gap-2 px-2 py-1 sm:w-[30rem] sm:px-3">
                      <span className="min-w-0 font-normal wrap-anywhere">
                        <strong className="block text-sm sm:mr-3 sm:inline">{person(member)}</strong>
                        {position(member)} · {money(member.rate)} MXN/h
                      </span>
                      {!readOnly && <IconButton label={'Quitar ' + person(member) + ' · ' + position(member)}
                        onClick={() => setRemoving(i)}><Trash2 /></IconButton>}
                    </div>
                  </th>
                </tr>
                {modes.map(mode => <tr key={mode}>
                  <th scope="row" className="sticky left-0 z-1 border-r border-b border-divider bg-surface px-2 sm:px-3">
                    <div className="flex min-h-control flex-wrap items-center justify-between gap-1">
                      <span className={mode === 'Plan' ? 'text-primary' : 'text-ink'}>{mode}</span>
                      <span>{money(cost(member, mode))}</span>
                    </div>
                  </th>
                  {days.map(({ date, holiday, weekend }) => {
                    const value = member.days[mode][date] ?? ''
                    const label = `${person(member)} · ${member.profile} · ${mode} · ${date}`
                    const invalid = !validOccupation(value)
                    const color = occupationColors.get(value)
                    return (
                      <td key={date} className={`h-control min-w-12 border-r border-b border-divider ${color ? color + ' font-semibold' : holiday ? 'bg-warning-surface' : weekend ? 'bg-canvas' : ''}`}>
                        {readOnly ? <span title={label}>{value || '–'}</span> :
                          <input id={`cell-${i}-${mode}-${date}`} list="occupations" aria-label={label} value={value}
                            className={`size-full w-12 text-center uppercase outline-offset-[-2px] ${color ? 'bg-transparent' : 'focus:bg-primary-soft'} aria-invalid:bg-error-surface aria-invalid:text-error-text [&::-webkit-calendar-picker-indicator]:hidden!`}
                            aria-invalid={invalid} aria-describedby={invalid ? 'occupation-error' : undefined}
                            autoComplete="off" onFocus={e => {
                              e.currentTarget.select()
                              const rect = e.currentTarget.getBoundingClientRect()
                              const edge = rect.bottom > window.innerHeight - 96 || rect.top < 120
                              e.currentTarget.scrollIntoView({ inline: 'nearest', block: edge ? 'center' : 'nearest' })
                            }}
                            onKeyDown={e => {
                              if (e.key === 'Delete') { e.preventDefault(); setCell(i, mode, date, '') }
                              else move(e)
                            }}
                            onChange={e => setCell(i, mode, date, e.target.value)} />}
                      </td>
                    )
                  })}
                </tr>)}
              </tbody>
            ))}
          </table>
        </div>
        {data.team.some(item => modes.some(mode => Object.values(item.days[mode]).some(v => !validOccupation(v)))) &&
          <p id="occupation-error" role="alert" className="text-sm text-error-text">Usa de 1 a 24 horas o un código de ocupación válido.</p>}
        <p className="text-xs text-muted">Los costos incluyen todas las fechas del servicio.</p>
      </>}
      <Dialog open={adding} title="Agregar integrante" onClose={() => setAdding(false)} footer={<>
        <Button variant="secondary" onClick={() => setAdding(false)}>Cancelar</Button>
        <Button disabled={!staff || !profile || duplicate} onClick={add}>Agregar</Button>
      </>}>
        <div className="grid gap-6 pt-2">
          <Autocomplete label="Staff" required options={lookups.staff} value={staff} onValueChange={setStaff} />
          <Select label="Perfil" required options={lookups.profiles} value={profile} onChange={e => setProfile(e.target.value)} />
          <p className="text-sm">Tarifa por hora · {rate !== undefined ? money(rate) + ' MXN' : 'Selecciona el perfil'}</p>
          {duplicate && <Alert tone="error">La persona ya tiene este perfil en el equipo.</Alert>}
        </div>
      </Dialog>
      <Dialog open={removing !== undefined} title="Quitar integrante" onClose={() => setRemoving(undefined)} footer={<>
        <Button variant="secondary" onClick={() => setRemoving(undefined)}>Cancelar</Button>
        <Button onClick={() => { change({ team: data.team.filter((_, i) => i !== removing) }); setRemoving(undefined) }}>Quitar</Button>
      </>}>
        Se quitarán esta asignación y sus ocupaciones de Plan y Real cuando guardes el servicio.
      </Dialog>
    </div>
  )
}
