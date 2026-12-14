import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { ChevronDown, ClipboardList, Eye, ListFilter, Pencil, Search, Trash2, Users, X } from 'lucide-react'
import { useSession } from '../../app/Session'
import {
  Alert, Button, Card, Checkbox, DatePicker, Dialog, EmptyState, IconButton, Pagination, Spinner, Table, TextField, Toast,
  type Option,
} from '../../design-system/components'
import { message, request, ServiceError, useQuery } from './api'
import { money, optionLabel, todayInMexico, type Lookups, type ServiceList, type Summary } from './model'

function offsetMonth(amount: number) {
  const now = todayInMexico()
  const [year, month, day] = now.split('-').map(Number)
  const last = new Date(Date.UTC(year, month + amount, 0))
  last.setUTCDate(Math.min(day, last.getUTCDate()))
  return last.toISOString().slice(0, 10)
}

function People({ selected, options, onChange }: { selected: string[]; options: Option[]; onChange: (ids: string[]) => void }) {
  const [draft, setDraft] = useState<string[] | null>(null)
  const label = selected.length > 1 ? selected.length + ' personas' : optionLabel(options, selected[0]) || 'Todas las personas'
  return (
    <div className="relative min-w-0">
      <button type="button" aria-haspopup="dialog" aria-label={'Personas · ' + label}
        onClick={() => setDraft(selected)} className="scb-control flex! items-center gap-2 text-left">
        <Users aria-hidden className="size-icon shrink-0 text-muted" />
        <span className="truncate">{label}</span>
        <ChevronDown aria-hidden className="ml-auto size-icon shrink-0 text-muted" />
      </button>
      <span aria-hidden className="scb-label">Personas</span>
      <Dialog open={draft !== null} title="Filtrar por personas" onClose={() => setDraft(null)} footer={<>
        <Button variant="text" onClick={() => setDraft([])}>Limpiar</Button>
        <Button onClick={() => { onChange(draft ?? []); setDraft(null) }}>Aplicar</Button>
      </>}>
        <p className="mb-3 text-sm">Incluye a quien creó el servicio, sus responsables y su equipo. Deja la selección vacía para ver a todos.</p>
        <div className="grid">
          {options.map(person => <Checkbox key={person.value} label={person.label}
            checked={draft?.includes(person.value) ?? false}
            onChange={e => setDraft(e.target.checked
              ? [...(draft ?? []), person.value] : (draft ?? []).filter(id => id !== person.value))} />)}
        </div>
      </Dialog>
    </div>
  )
}

function Actions({ item, onDelete }: { item: Summary; onDelete: () => void }) {
  const { search } = useLocation()
  const path = '/services/' + item.id
  const style = 'grid size-control place-items-center rounded-control text-primary hover:bg-primary-soft'
  return (
    <div className="flex justify-end">
      <Link to={path + search} aria-label={'Consultar ' + item.name} title="Consultar" className={style}><Eye aria-hidden className="size-icon" /></Link>
      {item.canManage && <>
        <Link to={path + '/edit' + search} aria-label={'Editar ' + item.name} title="Editar" className={style}><Pencil aria-hidden className="size-icon" /></Link>
        <IconButton label={'Dar de baja ' + item.name} onClick={onDelete}><Trash2 /></IconButton>
      </>}
    </div>
  )
}

function Rows({ items, onDelete }: { items: Summary[]; onDelete: (item: Summary) => void }) {
  const { search } = useLocation()
  const title = (item: Summary) => (
    <Link to={'/services/' + item.id + search} className="font-semibold wrap-anywhere text-primary hover:underline">{item.name}</Link>
  )
  const budget = (item: Summary) => item.budget ? money(Number(item.budget)) : '—'
  return <>
    <div className="hidden md:block">
      <Table caption="Servicios vigentes">
        <thead><tr>
          <th>Servicio</th><th>Tipo</th><th>Asignaciones</th><th className="text-right">Costo planificado</th>
          <th className="text-right">Acciones</th>
        </tr></thead>
        <tbody>{items.map(item => (
          <tr key={item.id} className="hover:bg-primary-soft/40">
            <td className="w-2/5 min-w-40 py-2"><div className="text-sm">{title(item)}</div>
              <p className="mt-1 wrap-anywhere text-muted">{item.businessId || 'Sin ID'}</p></td>
            <td>{item.typeLabel}</td>
            <td className="text-center tabular-nums">{item.teamSize}</td>
            <td className="text-right whitespace-nowrap tabular-nums">{budget(item)}</td>
            <td><Actions item={item} onDelete={() => onDelete(item)} /></td>
          </tr>
        ))}</tbody>
      </Table>
    </div>
    <ul className="divide-y divide-divider border-y border-divider md:hidden">
      {items.map(item => (
        <li className="grid gap-1 py-3 text-sm" key={item.id}>
          <span className="text-xs wrap-anywhere text-muted">{item.businessId || 'Sin ID'} · {item.typeLabel}</span>
          {title(item)}
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-xs">{budget(item)}{item.budget && ' MXN'} · Equipo ({item.teamSize})</span>
            <Actions item={item} onDelete={() => onDelete(item)} />
          </div>
        </li>
      ))}
    </ul>
  </>
}

export function Listing({ lookups }: { lookups: Lookups }) {
  const { retry, state } = useSession()
  const staffId = state.kind === 'active' ? state.session.user.staffId : ''
  const [params, setParams] = useSearchParams()
  const [target, setTarget] = useState<Summary>()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')
  const [notice, setNotice] = useState('')
  const [defaults] = useState(() => ({ from: offsetMonth(-3), to: offsetMonth(3) }))
  const people = params.has('staff') ? params.getAll('staff').filter(Boolean) : [staffId]
  const from = params.get('from') ?? defaults.from
  const to = params.get('to') ?? defaults.to
  const page = Math.max(1, Number(params.get('page')) || 1)
  const code = params.get('code') ?? ''
  const [term, setTerm] = useState(code)
  const [codeError, setCodeError] = useState('')
  useEffect(() => { setTerm(code); setCodeError('') }, [code])
  function findCode(value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set('code', value)
    else next.delete('code')
    next.delete('page')
    setTerm(value)
    setCodeError('')
    setParams(next, { replace: true })
  }
  const filtered = !!(people.length || from || to)
  const invalid = !code && !!from && !!to && from > to
  const query = new URLSearchParams({ page: String(page), from, to })
  if (code) query.set('code', code)
  else for (const id of people) query.append('staff', id)
  const { data, error, reload } = useQuery<ServiceList>(invalid ? '' : 'services?' + query)
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  function update(patch: { from?: string; to?: string; people?: string[]; page?: number }) {
    const next = new URLSearchParams({ from: patch.from ?? from, to: patch.to ?? to, page: String(patch.page ?? 1) })
    if (code) next.set('code', code)
    const ids = patch.people ?? people
    for (const id of ids.length ? ids : ['']) next.append('staff', id)
    setParams(next, { replace: true })
  }
  const clear = () => update({ people: [], from: '', to: '' })
  useEffect(() => { if (data && page > pages) update({ page: pages }) }, [data, page, pages])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  async function remove() {
    if (!target || busy) return
    setBusy(true)
    setFailure('')
    try {
      await request('services/' + target.id, 'DELETE')
      setNotice('Se dio de baja el servicio.')
      setTarget(undefined)
      reload()
    } catch (error) {
      if (error instanceof ServiceError && error.status === 401) retry()
      else setFailure(message(error))
    } finally { setBusy(false) }
  }

  return (
    <Card className="grid gap-5">
      <form role="search" className="flex flex-wrap items-start gap-2 pt-2" onSubmit={event => {
        event.preventDefault()
        if (!/^[\p{L}\p{N}]{1,100}$/u.test(term.trim())) return setCodeError('Escribe un código de negocio válido.')
        findCode(term.trim())
      }}>
        <TextField type="search" label="Código del servicio" className="min-w-40 flex-1" value={term}
          error={codeError} onChange={event => { setTerm(event.target.value); setCodeError('') }}
          hint="Busca por ID de negocio en todos los servicios vigentes." />
        <Button type="submit" compact className="px-4!"><Search aria-hidden className="size-icon-sm" />Buscar</Button>
        {code && <Button compact variant="text" className="px-3!" onClick={() => findCode('')}>Volver a mis filtros</Button>}
      </form>
      {!code && <div className="grid gap-5 pt-2 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_10rem_10rem_auto] md:gap-3">
        <div className="min-w-0 sm:col-span-2 md:col-auto">
          <People options={lookups.staff} selected={people} onChange={people => update({ people })} />
        </div>
        <DatePicker label="Desde" value={from} onChange={e => update({ from: e.target.value })} />
        <DatePicker label="Hasta" value={to} error={invalid ? 'Fecha anterior al inicio.' : undefined} onChange={e => update({ to: e.target.value })} />
        {filtered ? <Button variant="text" compact className="self-start px-2! text-sm!" onClick={clear}>
          <X aria-hidden className="size-icon-sm" />Limpiar filtros
        </Button> : <Button variant="text" compact className="self-start px-2! text-sm!"
          onClick={() => setParams({}, { replace: true })}>Restablecer mis filtros</Button>}
      </div>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <ListFilter aria-hidden className="size-icon text-primary" />{code ? 'Resultados para ' + code : 'Servicios vigentes'}
          {data && <span className="rounded-control bg-primary-soft px-2 py-0.5 text-sm text-primary">{data.total}</span>}
        </h2>
      </div>
      {invalid ? <Alert tone="error">Revisa el intervalo de fechas.</Alert> : error ?
        <div className="grid justify-items-start gap-3"><Alert tone="error">{message(error)}</Alert>
          <Button variant="secondary" onClick={reload}>Reintentar</Button></div> :
        !data || page > pages ? <Spinner label="Cargando servicios…" /> :
        !data.total ? <EmptyState icon={<ClipboardList />} title={code || filtered ? 'Sin coincidencias' : 'Aún no hay servicios'}>
          <p className="max-w-sm text-sm">{code ? 'No hay un servicio vigente con ese ID de negocio.' : filtered
            ? 'Prueba con otras personas o fechas. Pulsa Limpiar filtros para ver todos los servicios.'
            : 'Selecciona Nuevo servicio para crear el primero.'}</p>
        </EmptyState> : <>
          <Rows items={data.items} onDelete={item => { setTarget(item); setFailure('') }} />
          <Pagination page={page} pages={pages} onPageChange={page => update({ page })} />
        </>}
      <Dialog open={!!target} title="Dar de baja el servicio" onClose={() => { if (!busy) setTarget(undefined) }} footer={<>
        <Button variant="secondary" disabled={busy} onClick={() => setTarget(undefined)}>Cancelar</Button>
        <Button loading={busy} onClick={remove}>Dar de baja</Button>
      </>}>
        <p className="wrap-anywhere">¿Quieres dar de baja <strong>{target?.name}</strong>? Dejará de aparecer en el listado. Sus datos y su ID se conservarán.</p>
        {failure && <Alert tone="error">{failure}</Alert>}
      </Dialog>
      {notice && <Toast tone="success" onDismiss={() => setNotice('')}>{notice}</Toast>}
    </Card>
  )
}
