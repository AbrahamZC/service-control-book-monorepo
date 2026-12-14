import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import { IconButton, TextField } from '../../design-system/components'
import { DriveError, type PickDrive } from './drivePicker'
import { validLink } from './model'

type Props = {
  id: string; label: string; value: string; error?: string; onChange: (value: string) => void
  readOnly: boolean; maxLength?: number; pickDrive: PickDrive
}

function DriveIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#00832d" d="M8 2h8l-4 7z" />
    <path fill="#00ac47" d="M8 2l4 7-4 7H0z" />
    <path fill="#ffba00" d="M16 2l8 14h-8l-4-7z" />
    <path fill="#0066da" d="M0 16h8l-4 6z" />
    <path fill="#2684fc" d="M8 16h8l4 6H4z" />
    <path fill="#ea4335" d="M16 16h8l-4 6z" />
  </svg>
}

export function UrlField({ id, label, value, error, onChange, readOnly, maxLength, pickDrive }: Props) {
  const [pending, setPending] = useState(false)
  const [warning, setWarning] = useState('')
  const request = useRef<AbortController | null>(null)
  const latest = useRef(onChange)
  // El resto de la bitácora puede cambiar mientras se autoriza el acceso.
  useLayoutEffect(() => { latest.current = onChange }, [onChange])
  useEffect(() => () => request.current?.abort(), [])

  if (readOnly) return (
    <div className="min-w-0">
      <div className="mb-1 text-xs text-muted">{label}</div>
      {validLink(value) ? <a href={value} target="_blank" rel="noreferrer"
        className="inline-flex max-w-full items-center gap-1 text-sm text-primary underline">
        <span className="truncate">{value}</span><ArrowUpRight aria-hidden className="size-icon-sm shrink-0" />
      </a> : <span className="text-sm">Sin enlace</span>}
    </div>
  )

  const folder = id === 'folder'
  const action = folder ? 'Elegir carpeta de Google Drive' : 'Elegir archivo de Google Drive'
  async function choose(button: HTMLButtonElement) {
    if (pending) return
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setWarning('')
    try {
      const url = await pickDrive(folder, controller.signal, maxLength)
      if (url && !controller.signal.aborted) latest.current(url)
    } catch (cause) {
      if (!controller.signal.aborted) setWarning(cause instanceof DriveError ? cause.message : 'Drive no disponible.')
    } finally {
      if (!controller.signal.aborted) {
        setPending(false)
        button.focus({ preventScroll: true })
      }
    }
  }

  return <TextField {...{ id, label, maxLength, value, error }} type="url" hint={warning}
    onChange={e => {
      request.current?.abort()
      setPending(false)
      setWarning('')
      onChange(e.target.value)
    }}
    endAction={<IconButton label={action} className="focus-visible:-outline-offset-4 hover:bg-transparent!"
      aria-haspopup="dialog" aria-description={label} aria-controls={id}
      aria-busy={pending} aria-disabled={pending} onClick={e => void choose(e.currentTarget)}>
      {pending ? <LoaderCircle className="motion-safe:animate-spin" /> : <DriveIcon />}
    </IconButton>} />
}
