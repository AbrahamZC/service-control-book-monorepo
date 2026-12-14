import { ClipboardList, FilePenLine, Pencil, Plus } from 'lucide-react'
import { useParams } from 'react-router'
import { ActionLink, BackLink } from '../../app/Links'
import { Card, EmptyState } from '../../design-system/components'

const titles = {
  list: 'Gestión de Servicios',
  new: 'Nuevo servicio',
  detail: 'Detalle del servicio',
  edit: 'Editar servicio',
}

export function ServicePage({ mode }: { mode: keyof typeof titles }) {
  const { id } = useParams()
  const detailPath = '/services/' + encodeURIComponent(id ?? '')
  const title = titles[mode]
  const form = mode === 'new' || mode === 'edit'

  return (
    <div className="grid gap-5">
      <title>{title + ' · SCB'}</title>
      {mode === 'edit'
        ? <BackLink to={detailPath}>Volver al detalle</BackLink>
        : mode !== 'list' && <BackLink to="/services">Volver a Servicios</BackLink>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-semibold">{title}</h1>
          {id && <p className="mt-1 text-sm wrap-anywhere">Referencia · {id}</p>}
        </div>
        {mode === 'list' &&
          <ActionLink to="/services/new"><Plus className="size-icon" aria-hidden />Nuevo servicio</ActionLink>}
        {mode === 'detail' &&
          <ActionLink to={detailPath + '/edit'}><Pencil className="size-icon" aria-hidden />Editar servicio</ActionLink>}
      </div>
      <Card>
        <EmptyState icon={form ? <FilePenLine /> : <ClipboardList />}
          title={form ? 'Formulario en preparación' : 'Consulta en preparación'}>
          <p className="max-w-sm text-sm">
            {form ? 'La captura de datos aún no está habilitada.' : 'La información de los servicios aún no está disponible.'}
          </p>
        </EmptyState>
      </Card>
    </div>
  )
}
