import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { LockKeyhole, RefreshCw } from 'lucide-react'
import { AccessError, signIn, type Challenge } from '../../api/auth'
import { useSession } from '../../app/Session'
import { Alert, Button, Card, Spinner } from '../../design-system/components'
import { disableAutomaticLogin, hideGoogle, showGoogle } from './google'
import { AccessBook } from './AccessBook'

function TryAgain({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="grid gap-3">
      <Alert tone="error">{message}</Alert>
      <Button compact variant="secondary" onClick={onRetry}>
        <RefreshCw className="mr-1 size-icon-sm" aria-hidden />Reintentar
      </Button>
    </div>
  )
}

function GoogleAccess({ challenge }: { challenge: Challenge }) {
  const { enter, signedOut } = useSession()
  const button = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState<'loading' | 'ready' | 'checking'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    const element = button.current!
    let disposed = false
    let pending = false
    async function submit(credential: string) {
      if (disposed || pending) return
      pending = true
      setError('')
      setStep('checking')
      try {
        const session = await signIn(credential)
        if (!disposed) enter(session)
      } catch (reason) {
        if (disposed) return
        disableAutomaticLogin()
        pending = false
        setStep('ready')
        setError(reason instanceof AccessError ? reason.message : 'No se pudo validar tu cuenta. Inténtalo de nuevo.')
      }
    }
    showGoogle(element, challenge, !signedOut, submit).then(() => {
      if (!disposed && !pending) setStep('ready')
    }).catch(() => {
      if (!disposed) setError('No se pudo cargar el acceso de Google. Revisa tu conexión.')
    })
    return () => {
      disposed = true
      hideGoogle()
      element.replaceChildren()
    }
  }, [challenge, enter, signedOut])

  return (
    <div className="grid gap-3">
      <div className="relative min-h-control">
        <div ref={button} aria-hidden={step !== 'ready'} className={step === 'ready' ? '' : 'invisible'} />
        {step !== 'ready' && !error && (
          <div className="absolute inset-0 grid place-items-center text-sm text-primary">
            <Spinner label={step === 'loading' ? 'Conectando con Google…' : 'Validando tu cuenta…'} />
          </div>
        )}
      </div>
      {error && <TryAgain message={error} onRetry={() => window.location.reload()} />}
    </div>
  )
}

export function Login() {
  const { state, retry } = useSession()
  const location = useLocation()
  if (state.kind === 'active') {
    const from = location.state?.from
    const safe = typeof from === 'string' && /^\/(?![\/\\])/.test(from)
    return <Navigate replace to={safe ? from : '/'} />
  }

  return (
    <Card aria-labelledby="login-title" className="mx-auto w-full max-w-md overflow-hidden md:max-w-none">
      <title>Iniciar sesión · SCB</title>
      <div className="-m-5 grid sm:-m-6 md:grid-cols-2">
        <div className="grid place-items-center bg-primary-soft px-6 py-4 md:min-h-[26rem] md:px-9">
          <AccessBook />
        </div>
        <div className="grid min-w-0 content-center gap-7 px-6 py-8 sm:p-10 lg:p-12">
          <div>
            <h1 className="mb-3 text-4xl font-semibold" id="login-title">Iniciar sesión</h1>
            <p className="leading-relaxed">Usa tu cuenta de Google Workspace <span
              className="block font-semibold text-primary wrap-anywhere">@grupoasesores.com.mx</span></p>
          </div>
          {state.kind === 'checking' && (
            <div className="grid min-h-control place-items-center text-sm text-primary">
              <Spinner label="Comprobando tu sesión…" />
            </div>
          )}
          {state.kind === 'unavailable' && <TryAgain message={state.message} onRetry={retry} />}
          {state.kind === 'guest' && <GoogleAccess challenge={state.challenge} />}
          <p className="flex items-center gap-2 border-t border-divider pt-5 text-sm">
            <LockKeyhole aria-hidden className="size-icon shrink-0 text-primary" />
            Solo para miembros activos de Staff.
          </p>
        </div>
      </div>
    </Card>
  )
}
