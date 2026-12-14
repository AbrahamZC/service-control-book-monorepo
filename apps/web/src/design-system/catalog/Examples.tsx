import { useState } from 'react'
import { CirclePlus, FileSearch, FolderOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import {
  Alert, Button, Card, Dialog, Drawer, EmptyState, IconButton, Pagination, Spinner, Table, TextField, Toast,
} from '../components'

export function Actions() {
  const [action, setAction] = useState('')
  return (
    <div className="grid gap-6">
      <Card>
        <h2 className="mb-5 text-lg font-semibold">Acciones de formulario</h2>
        <div className="grid items-center gap-5 sm:grid-cols-3">
          {(['primary', 'secondary', 'text'] as const).map((variant, index) => {
            const name = ['Primario', 'Secundario', 'De texto'][index]
            return (
              <div key={variant} className="grid gap-3">
                <h3 className="text-sm font-semibold">{name}</h3>
                <Button variant={variant} onClick={() => setAction(name)}>
                  {index === 0 && <Plus aria-hidden className="size-icon" />}
                  {['Nuevo servicio', 'Cancelar', 'Ver detalles'][index]}
                </Button>
                <Button variant={variant} loading>Procesando…</Button>
                <Button variant={variant} disabled>Deshabilitado</Button>
              </div>
            )
          })}
        </div>
      </Card>
      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Acción compacta</h2>
          <Button compact variant="secondary" className="w-full" onClick={() => setAction('Añadir asignación')}>
            <CirclePlus aria-hidden className="size-icon" />Añadir asignación
          </Button>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Acciones con icono</h2>
          <div className="flex gap-4">
            <IconButton label="Buscar" onClick={() => setAction('Buscar')}><Search /></IconButton>
            <IconButton label="Editar" onClick={() => setAction('Editar')}><Pencil /></IconButton>
            <IconButton label="Eliminar" disabled><Trash2 /></IconButton>
          </div>
        </Card>
      </div>
      {action && <Toast onDismiss={() => setAction('')}>Acción de ejemplo · {action}</Toast>}
    </div>
  )
}

const rows = [
  ['SCB-001', 'Portal de proveedores', 'Proyectos'],
  ['SCB-002', 'Equipo de aplicaciones', 'Staffing'],
  ['SCB-003', 'Mejoras de inventario', 'Bolsa de horas'],
  ['SCB-004', 'Taller de accesibilidad', 'Capacitación interna'],
  ['SCB-005', 'Centro de ayuda', 'Proyectos'],
  ['SCB-006', 'Soporte de operaciones', 'Staffing'],
]

export function Data() {
  const [page, setPage] = useState(1)
  const [record, setRecord] = useState('')
  const perPage = 3
  const start = (page - 1) * perPage

  return (
    <div className="grid gap-6">
      <Card>
        <h2 className="mb-5 text-lg font-semibold">Tabla con paginación</h2>
        <Table caption="Servicios de ejemplo" className="min-w-[38rem]">
          <thead><tr>{['ID', 'Servicio', 'Tipo', 'Acciones'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>
            {rows.slice(start, start + perPage).map(([id, name, type]) => (
              <tr key={id} className="hover:bg-primary-soft">
                <td className="tabular-nums">{id}</td><td>{name}</td><td>{type}</td>
                <td className="w-24">
                  <IconButton label={`Consultar ${id}`} onClick={() => setRecord(name)}><FileSearch /></IconButton>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <div className="mt-3">
          <Pagination page={page} pages={Math.ceil(rows.length / perPage)} onPageChange={setPage} />
        </div>
      </Card>
      <Card>
        <EmptyState title="Sin resultados" icon={<FolderOpen />}>
          <p className="text-sm">No hay servicios que coincidan con la búsqueda.</p>
        </EmptyState>
      </Card>
      <Dialog open={Boolean(record)} title="Consulta de ejemplo" onClose={() => setRecord('')}>{record}</Dialog>
    </div>
  )
}

export function Feedback() {
  const [surface, setSurface] = useState<'dialog' | 'drawer' | 'toast' | null>(null)
  const close = () => setSurface(null)
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card className="grid gap-4">
        <h2 className="text-lg font-semibold">Mensajes de estado</h2>
        <Alert>Los cambios se mostrarán en la vista previa.</Alert>
        <Alert tone="success">Se guardaron los cambios.</Alert>
        <Alert tone="warning">Quedan campos por completar.</Alert>
        <Alert tone="error">No se pudo guardar. Inténtalo de nuevo.</Alert>
        <Spinner label="Cargando servicios…" />
      </Card>
      <Card className="grid gap-4">
        <h2 className="text-lg font-semibold">Superficies interactivas</h2>
        <Button onClick={() => setSurface('drawer')}>Abrir panel lateral</Button>
        <Button variant="secondary" onClick={() => setSurface('dialog')}>Abrir diálogo</Button>
        <Button variant="text" onClick={() => setSurface('toast')}>Mostrar aviso</Button>
      </Card>
      <Dialog open={surface === 'dialog'} title="¿Descartar los cambios?" onClose={close}
        footer={<><Button variant="secondary" onClick={close}>Cancelar</Button>
          <Button onClick={() => setSurface('toast')}>Descartar</Button></>}>
        <p>Se perderán los cambios de este ejemplo.</p>
      </Dialog>
      <Drawer open={surface === 'drawer'} title="Añadir responsable" onClose={close}
        footer={<Button onClick={close}>Listo</Button>}>
        <TextField label="Nombre" hint="Escribe el nombre del responsable." />
      </Drawer>
      {surface === 'toast' && <Toast tone="success" onDismiss={close}>Acción completada.</Toast>}
    </div>
  )
}
