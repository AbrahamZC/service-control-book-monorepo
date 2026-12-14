import { useRef, useState } from 'react'
import { Download, FileJson, FileSpreadsheet, Upload } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { Alert, Button, Dialog } from '../../design-system/components'
import { useSession } from '../../app/Session'
import { message, request, ServiceError } from './api'
import { downloadService, FileIssue, readService } from './exchange'
import type { Lookups, Service } from './model'

const style = 'px-4!'

export function ExportService({ data, lookups }: { data: Service; lookups: Lookups }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function download(excel: boolean) {
    setPending(true)
    setError('')
    try {
      await downloadService(data, lookups, excel)
      setOpen(false)
    } catch (e) {
      setError(e instanceof FileIssue ? e.message : 'No se pudo generar el archivo. Intenta de nuevo.')
    } finally { setPending(false) }
  }
  return <>
    <Button variant="secondary" className={style} onClick={() => { setOpen(true); setError('') }}>
      <Download aria-hidden className="size-icon" />Exportar
    </Button>
    <Dialog title="Exportar servicio" open={open} onClose={() => setOpen(false)}>
      <div className="grid gap-4">
        <p className="text-sm wrap-anywhere">{data.name}</p>
        <Button disabled={pending} onClick={() => download(false)}><FileJson aria-hidden />SCB (.scbgapsi)</Button>
        <Button variant="secondary" disabled={pending} onClick={() => download(true)}><FileSpreadsheet aria-hidden />Excel (.xlsx)</Button>
        <p className="text-sm">Ambos formatos incluyen las cuatro secciones, las tarifas y los enlaces del servicio.</p>
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    </Dialog>
  </>
}

type Collision = { id: string | null; reserved: boolean }

export function ImportService({ lookups }: { lookups: Lookups }) {
  const input = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState('')
  const [existing, setExisting] = useState<{ draft: Service; id: string | null }>()
  const [pending, setPending] = useState(false)
  const { retry } = useSession()
  const { search } = useLocation()
  const navigate = useNavigate()

  function create(draft: Service) {
    void navigate('/services/new' + search, { state: { draft } })
  }
  async function load(file: File) {
    setPending(true)
    try {
      const draft = await readService(file, lookups)
      if (draft.businessId) {
        const check = await request<Collision>('services/by-code?code=' + encodeURIComponent(draft.businessId))
        if (check.id || check.reserved) return setExisting({ draft, id: check.id })
      }
      create(draft)
    } catch (e) {
      if (e instanceof ServiceError && e.status === 401) return retry()
      setProblem(e instanceof FileIssue ? e.message : message(e))
    } finally { setPending(false) }
  }

  return <>
    <input ref={input} hidden type="file" accept=".xlsx,.scbgapsi" aria-label="Archivo de servicio"
      onChange={e => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (file) void load(file)
      }} />
    <Button variant="secondary" className={style} loading={pending} onClick={() => input.current?.click()}>
      {!pending && <Upload aria-hidden className="size-icon" />}Importar
    </Button>
    <Dialog title="No se pudo importar" open={!!problem} onClose={() => setProblem('')}>
      <Alert tone="error">{problem}</Alert>
    </Dialog>
    <Dialog title="ID de negocio en uso" open={!!existing} onClose={() => setExisting(undefined)}>
      {existing && <div className="grid gap-4">
        <p className="text-sm wrap-anywhere">El ID <strong>{existing.draft.businessId}</strong> {existing.id
          ? 'ya existe. Puedes crear una copia con los datos del archivo o abrir la última versión guardada y descartar el archivo.'
          : 'está reservado por un servicio dado de baja. Puedes crear una copia sin ID.'}</p>
        <Button onClick={() => create({ ...existing.draft, businessId: '' })}>Crear copia sin ID</Button>
        {existing.id && <Button variant="secondary" onClick={() => navigate('/services/' + existing.id + search)}>
          Abrir última versión
        </Button>}
        <Button variant="text" onClick={() => setExisting(undefined)}>Cancelar</Button>
      </div>}
    </Dialog>
  </>
}
