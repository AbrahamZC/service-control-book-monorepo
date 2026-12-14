import { useEffect, useRef, useState, type RefObject } from 'react'
import { CalendarDays, ClipboardList, FileText, Save, Users } from 'lucide-react'
import { useBlocker, useLocation, useNavigate, useOutletContext } from 'react-router'
import { useSession } from '../../app/Session'
import type { ExitGuard } from '../../app/Layout'
import { Alert, Button, Card, Dialog, Toast } from '../../design-system/components'
import { message, request, ServiceError } from './api'
import { monthOf, type Lookups, type Service } from './model'
import { Basic, Log, Planned } from './Sections'
import { useDrivePicker } from './drivePicker'
import { Team } from './Team'
import { validate, type Errors } from './validation'

const tabs = [
  { label: 'Información básica', icon: FileText },
  { label: 'Planificado', icon: CalendarDays },
  { label: 'Equipo', icon: Users },
  { label: 'Bitácora', icon: ClipboardList },
]

type Props = { initial: Service; lookups: Lookups; readOnly: boolean; back: string; tab: number; setTab: (tab: number) => void }

export function ServiceForm({ initial, lookups, readOnly, back, tab, setTab }: Props) {
  const { search, state } = useLocation()
  const [data, setData] = useState<Service>(() => (!initial.id && state?.draft) || initial)
  const [month, setMonth] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [touched, setTouched] = useState<Set<string>>(new Set())
  const [failure, setFailure] = useState('')
  const [invalidField, setInvalidField] = useState('')
  const [duplicate, setDuplicate] = useState('')
  const [busy, setBusy] = useState(false)
  const pickDrive = useDrivePicker(!readOnly)
  const { retry } = useSession()
  const navigate = useNavigate()
  const [imported] = useState(() => !!state?.draft)
  const [notice, setNotice] = useState<string>(state?.saved ?? '')
  const saved = useRef(false)
  const dirty = !readOnly && JSON.stringify(initial) !== JSON.stringify(data)
  const blocker = useBlocker(({ historyAction, currentLocation, nextLocation }) => {
    const clearedDraft = historyAction === 'REPLACE' && currentLocation.state?.draft &&
      currentLocation.pathname === nextLocation.pathname && !nextLocation.state
    return !clearedDraft && !saved.current && (busy || dirty)
  })
  const exit = useOutletContext<RefObject<ExitGuard | null>>()

  useEffect(() => {
    if (!notice && !imported) return
    void navigate({ search }, { replace: true, state: null })
    if (imported) return
    const timer = window.setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice, imported, navigate, search])

  useEffect(() => {
    if (!dirty && !busy) return
    function warn(event: BeforeUnloadEvent) {
      if (saved.current) return
      event.preventDefault()
      event.returnValue = true
    }
    exit.current = {
      confirm: () => !busy && window.confirm('Hay cambios sin guardar. ¿Descartarlos y cerrar sesión?'),
      release: () => { saved.current = true },
    }
    window.addEventListener('beforeunload', warn)
    return () => { exit.current = null; window.removeEventListener('beforeunload', warn) }
  }, [dirty, busy, exit])

  const issues = validate(data)
  if (duplicate && data.businessId === duplicate) issues[0].businessId = 'Este ID de negocio ya está registrado.'
  const errors: Errors = submitted ? { ...issues[tab] } : Object.fromEntries(Object.entries(issues[tab]).filter(([id]) => touched.has(id)))
  const invalid = issues.findIndex(section => Object.keys(section).length)
  function change(patch: Partial<Service>) {
    if (!readOnly && !busy) {
      if (patch.team && !month) setMonth(monthOf(data))
      setFailure('')
      setInvalidField('')
      setData(old => ({ ...old, ...patch }))
    }
  }

  function goToField(section: number, field: string) {
    setTab(section)
    if (field.startsWith('cell-')) setMonth(field.slice(-10, -3))
    requestAnimationFrame(() => {
      const input = document.getElementById(field) ?? document.getElementById('issue')
      input?.focus({ preventScroll: true })
      input?.scrollIntoView({ block: 'center', inline: 'center' })
    })
  }

  async function save() {
    if (readOnly || busy) return
    setSubmitted(true)
    setFailure('')
    if (invalid >= 0) return goToField(invalid, Object.keys(issues[invalid])[0])
    setBusy(true)
    try {
      const result = await request<{ id: string }>(data.id ? 'services/' + data.id : 'services', data.id ? 'PUT' : 'POST',
        { ...data, budget: data.budget.replace(/\.$/, '') })
      saved.current = true
      await navigate('/services/' + result.id + search, { replace: true, state: { saved: data.id ? 'Cambios guardados.' : 'Servicio creado.' } })
    } catch (error) {
      setBusy(false)
      if (error instanceof ServiceError && error.status === 401) return retry()
      if (error instanceof ServiceError && error.status === 409) {
        setDuplicate(data.businessId)
        return goToField(0, 'businessId')
      }
      setFailure(message(error))
      if (error instanceof ServiceError && error.field) {
        const field = error.field
        const section = /^(effort|budget|start-|end-|milestones)/.test(field) ? 1
          : field === 'team' ? 2 : /^(email-|video-|date-|log)/.test(field) ? 3 : 0
        setInvalidField(field)
        return goToField(section, field)
      }
      requestAnimationFrame(() => document.getElementById('issue')?.focus())
    }
  }

  if (invalidField && failure) errors[invalidField] = 'Revisa el valor ingresado.'
  const props = { data, lookups, readOnly, change, errors }
  return (
    <Card className="grid grid-cols-1 gap-6">
      {imported && <p role="status" className="rounded-control bg-primary-soft p-3 text-sm text-primary">
        Archivo cargado como borrador. Revisa los datos y las tarifas vigentes antes de crear el servicio.
      </p>}
      <div role="tablist" aria-label="Secciones del servicio" className="grid grid-cols-2 border-b border-divider bg-surface sm:sticky sm:top-header sm:z-10 sm:flex">
        {tabs.map(({ label, icon: Icon }, i) => (
          <button key={label} id={'tab-' + i} type="button" role="tab" aria-selected={i === tab} aria-controls="section"
            tabIndex={i === tab ? 0 : -1} onClick={() => setTab(i)}
            onKeyDown={e => {
              const next = e.key === 'ArrowRight' ? (i + 1) % 4 : e.key === 'ArrowLeft' ? (i + 3) % 4
                : e.key === 'Home' ? 0 : e.key === 'End' ? 3 : -1
              if (next >= 0) { e.preventDefault(); setTab(next); document.getElementById('tab-' + next)?.focus() }
            }}
            className="flex min-h-action flex-1 items-center justify-center gap-2 border-b-2 border-transparent px-1 py-2 text-sm font-semibold hover:bg-primary-soft aria-selected:border-primary aria-selected:text-primary">
            <Icon aria-hidden className="hidden size-icon shrink-0 md:block" />{label}
            {submitted && !!Object.keys(issues[i]).length && <span aria-label="Con errores" className="text-error-text">!</span>}
          </button>
        ))}
      </div>
      {(failure || (submitted && invalid >= 0 && invalid !== tab)) &&
        <div id="issue" tabIndex={-1} className="scroll-mt-24">
          <Alert tone="error">{failure || 'Revisa los campos marcados antes de guardar.'}</Alert>
        </div>}
      <div role="tabpanel" id="section" aria-labelledby={'tab-' + tab} inert={busy}
        className="min-w-0 pt-1 [&_input]:scroll-my-32 [&_select]:scroll-my-32"
        onBlur={e => {
          const id = e.target.id
          if (!readOnly && id && !id.startsWith('cell-')) setTouched(old => new Set(old).add(id))
        }}>
        {tab === 0 && <Basic {...props} pickDrive={pickDrive} />}
        {tab === 1 && <Planned {...props} />}
        {tab === 2 && <Team {...props} original={initial.team} month={month || monthOf(data)} onMonth={setMonth} />}
        {tab === 3 && <Log {...props} pickDrive={pickDrive} />}
      </div>
      {!readOnly && <div className="sticky bottom-0 z-5 -mx-1 flex flex-wrap items-center justify-end gap-2 border-t border-divider bg-surface px-1 py-3">
        {dirty && <span className="mr-auto hidden text-xs text-muted sm:block">Cambios sin guardar</span>}
        <Button variant="text" className="px-3!" disabled={busy} onClick={() => void navigate(back)}>Cancelar</Button>
        <Button className="px-4! sm:px-8!" loading={busy} onClick={save}>
          {!busy && <Save aria-hidden className="size-icon" />}{data.id ? 'Guardar cambios' : 'Crear servicio'}
        </Button>
      </div>}
      <Dialog open={blocker.state === 'blocked' && !busy} title="Cambios sin guardar" onClose={() => blocker.reset?.()} footer={<>
        <Button variant="secondary" onClick={() => blocker.reset?.()}>Seguir editando</Button>
        <Button onClick={() => blocker.proceed?.()}>Descartar</Button>
      </>}>
        Si sales, perderás los cambios de todas las pestañas del servicio.
      </Dialog>
      {notice && <Toast tone="success" onDismiss={() => setNotice('')}>{notice}</Toast>}
    </Card>
  )
}
