import { ArrowUpRight, Plus, Trash2 } from 'lucide-react'
import {
  Autocomplete, CurrencyInput, DatePicker, IconButton, Select, TextField,
} from '../../design-system/components'
import { optionLabel, replaceAt, validLink, type Lookups } from './model'
import type { SectionProps } from './validation'

type WithLookups = SectionProps & { lookups: Lookups }

function UrlField({ id, label, value, error, onChange, readOnly, maxLength }: {
  id: string; label: string; value: string; error?: string; onChange: (value: string) => void
  readOnly: boolean; maxLength?: number
}) {
  if (readOnly) return (
    <div className="min-w-0">
      <div className="mb-1 text-xs text-muted">{label}</div>
      {validLink(value) ? <a href={value} target="_blank" rel="noreferrer"
        className="inline-flex max-w-full items-center gap-1 text-sm text-primary underline">
        <span className="truncate">{value}</span><ArrowUpRight aria-hidden className="size-icon-sm shrink-0" />
      </a> : <span className="text-sm">Sin enlace</span>}
    </div>
  )
  return <TextField {...{ id, label, maxLength, value, error }} type="url" onChange={e => onChange(e.target.value)} />
}

export function Basic({ data, change, errors, readOnly, lookups }: WithLookups) {
  const rows = data.participants
  return (
    <div className="grid gap-6">
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <TextField id="name" label="Nombre del servicio" required value={data.name} readOnly={readOnly}
          error={errors.name} onChange={e => change({ name: e.target.value })} />
        <Select id="type" label="Tipo de servicio" required options={lookups.serviceTypes} disabled={readOnly}
          value={data.type} error={errors.type} onChange={e => change({ type: e.target.value })} />
        {(['annex', 'businessId'] as const).map(key => (
          <TextField key={key} id={key} label={key === 'annex' ? 'Anexo' : 'ID de negocio'}
            maxLength={readOnly ? undefined : 100} value={data[key]} readOnly={readOnly}
            error={errors[key]} onChange={e => change({ [key]: e.target.value })} />
        ))}
        <UrlField id="folder" label="Folder del servicio" maxLength={200} value={data.folder}
          error={errors.folder} readOnly={readOnly} onChange={folder => change({ folder })} />
        <UrlField id="status" label="Liga del estatus" maxLength={100} value={data.status}
          error={errors.status} readOnly={readOnly} onChange={status => change({ status })} />
      </div>
      <div>
        <h2 className="mb-3 text-lg font-semibold">Responsables</h2>
        <div className="divide-y divide-divider border-y border-divider">
          {lookups.roles.map(({ value, label }) => {
            const matches = rows.map((row, i) => ({ ...row, i })).filter(row => row.role === value)
            return (
              <section key={value} aria-label={label} className="py-2">
                <div className="flex min-h-control items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{label} <span className="ml-1 font-normal text-muted">({matches.length})</span></h3>
                  {!readOnly && <button type="button" aria-label={'Agregar ' + label}
                    className="flex min-h-control items-center gap-1 rounded-control px-2 text-sm font-semibold text-primary hover:bg-primary-soft"
                    onClick={() => change({ participants: [...rows, { id: crypto.randomUUID(), role: value, staff: '', date: '' }] })}>
                    <Plus aria-hidden className="size-icon-sm" />Agregar
                  </button>}
                </div>
                {matches.map(({ id, staff, date, i }) => (
                  <div key={id ?? i} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.65fr)_auto]">
                    {readOnly ? <TextField label="Staff" readOnly value={optionLabel(lookups.staff, staff) || 'Persona inactiva'} /> :
                      <Autocomplete id={'staff-' + i} label="Staff" required options={lookups.staff} value={staff}
                        error={errors['staff-' + i]} onValueChange={staff => change({ participants: replaceAt(rows, i, { staff }) })} />}
                    <DatePicker id={'assigned-' + i} label="Fecha de asignación" required value={date} readOnly={readOnly}
                      className="col-start-1 sm:col-auto" error={errors['assigned-' + i]}
                      onChange={e => change({ participants: replaceAt(rows, i, { date: e.target.value }) })} />
                    {!readOnly && <IconButton label={'Quitar responsable ' + (i + 1)} className="col-start-2 row-start-1 sm:col-auto sm:row-auto"
                      onClick={() => change({ participants: rows.filter((_, index) => index !== i) })}><Trash2 /></IconButton>}
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function Planned({ data, change, errors, readOnly }: SectionProps) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <CurrencyInput id="budget" label="Costo planificado" value={data.budget} readOnly={readOnly}
          hint="Presupuesto independiente de los costos del equipo." error={errors.budget} onValueChange={budget => change({ budget })} />
        <TextField id="effort" label="Esfuerzo en horas" inputMode="numeric" value={data.effort} readOnly={readOnly}
          error={errors.effort} onChange={e => change({ effort: e.target.value })} />
      </div>
      <div>
        <h2 className="mb-3 text-lg font-semibold">Hitos</h2>
        <div className="divide-y divide-divider border-y border-divider">
          {data.milestones.map(({ name, start, end }, i) => (
            <section key={name} aria-label={name} className="grid items-start gap-5 py-5 sm:grid-cols-[1fr_1.5fr_1.5fr]">
              <h3 className="text-sm font-semibold sm:pt-field">{name}</h3>
              <DatePicker id={'start-' + i} label="Inicio" value={start} readOnly={readOnly} error={errors['start-' + i]}
                onChange={e => change({ milestones: replaceAt(data.milestones, i, { start: e.target.value }) })} />
              <DatePicker id={'end-' + i} label="Fin" min={start} value={end} readOnly={readOnly} error={errors['end-' + i]}
                onChange={e => change({ milestones: replaceAt(data.milestones, i, { end: e.target.value }) })} />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Log({ data, change, errors, readOnly, lookups }: WithLookups) {
  return (
    <div>
      <h2 className="mb-2 text-lg font-semibold">Eventos y evidencias</h2>
      <div className="divide-y divide-divider">
        {data.log.map(({ code, date, email, video }, i) => {
          const label = optionLabel(lookups.events, code)
          const update = (patch: Partial<typeof data.log[number]>) => change({ log: replaceAt(data.log, i, patch) })
          return (
            <section key={code} aria-label={label} className="grid gap-5 py-5">
              <h3 className="flex items-baseline gap-2 text-sm font-semibold">
                <span className="min-w-10 rounded-control bg-primary-soft px-2 py-1 text-center text-xs text-primary">{code}</span>
                {label.replace(/^Correo y video (de (la )?)?/, '')}
              </h3>
              <div className="grid gap-5 sm:grid-cols-[9.5rem_minmax(0,1fr)_minmax(0,1fr)]">
                <DatePicker id={'date-' + code} label="Fecha" value={date} readOnly={readOnly} error={errors['date-' + code]}
                  onChange={e => update({ date: e.target.value })} />
                <UrlField id={'email-' + code} label="Enlace al correo" value={email} readOnly={readOnly}
                  error={errors['email-' + code]} onChange={email => update({ email })} />
                <UrlField id={'video-' + code} label="Enlace al video" value={video} readOnly={readOnly}
                  error={errors['video-' + code]} onChange={video => update({ video })} />
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
