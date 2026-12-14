import { useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { useLocation, useParams } from 'react-router'
import { ActionLink, BackLink } from '../../app/Links'
import { Alert, Button, Card, Spinner } from '../../design-system/components'
import { message, ServiceError, useQuery } from './api'
import { emptyService, type Lookups, type Service } from './model'
import { ExportService, ImportService } from './ServiceFiles'
import { Listing } from './ServiceList'
import { ServiceForm } from './ServiceForm'

const titles = {
  list: 'Gestión de Servicios',
  new: 'Nuevo servicio',
  detail: 'Detalle del servicio',
  edit: 'Editar servicio',
}

export function ServicePage({ mode }: { mode: keyof typeof titles }) {
  const { id } = useParams()
  const { search, state } = useLocation()
  const [tab, setTab] = useState<number>(() =>
    mode === 'edit' && Number.isInteger(state?.tab) && state.tab >= 0 && state.tab < 4 ? state.tab : 0)
  const lookups = useQuery<Lookups>('lookups')
  const record = useQuery<Service>(id ? 'services/' + encodeURIComponent(id) : '')
  const error = record.error ?? lookups.error
  const detailPath = '/services/' + encodeURIComponent(id ?? '')
  const title = titles[mode]
  const service = record.data
  const editing = mode === 'edit'
  const ready = lookups.data && (!id || service)
  const back = (editing ? detailPath : '/services') + search
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <title>{title + ' · SCB'}</title>
      {mode !== 'list' && <div><BackLink to={back}>{editing ? 'Volver al detalle' : 'Volver a Servicios'}</BackLink></div>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-auto basis-56">
          <h1 className="text-4xl font-semibold">{title}</h1>
          {service && <p className="mt-1 text-sm wrap-anywhere">
            {service.name}{service.businessId && ' · ' + service.businessId}
          </p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'list' && lookups.data && <ImportService lookups={lookups.data} />}
          {mode === 'detail' && service && lookups.data && <ExportService data={service} lookups={lookups.data} />}
          {mode === 'list' && <ActionLink to={'/services/new' + search}><Plus className="size-icon" aria-hidden />Nuevo servicio</ActionLink>}
          {mode === 'detail' && service?.canManage &&
            <ActionLink to={detailPath + '/edit' + search} state={{ tab }}><Pencil className="size-icon" aria-hidden />Editar servicio</ActionLink>}
        </div>
      </div>
      {error ? (
        <Card className="grid gap-4">
          <Alert tone="error">{message(error)}</Alert>
          {!(error instanceof ServiceError && error.status === 404) &&
            <Button variant="secondary" onClick={() => { lookups.reload(); record.reload() }}>Reintentar</Button>}
        </Card>
      ) : !ready || !lookups.data ? <Card><Spinner label="Cargando información…" /></Card> :
        mode === 'list' ? <Listing lookups={lookups.data} /> :
        editing && !service?.canManage ? <Alert tone="warning">Solo tienes acceso de consulta a este servicio.</Alert> :
        <ServiceForm key={mode + id} initial={service ?? emptyService(lookups.data)} lookups={lookups.data}
          readOnly={mode === 'detail'} back={back} tab={tab} setTab={setTab} />}
    </div>
  )
}
