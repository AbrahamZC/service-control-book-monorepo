import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AccessError, inspectSession, signOut, type Session } from '../api/auth'
import { disableAutomaticLogin } from '../features/auth/google'

const logoutMarker = 'scb.signedOut'

function skipAutomaticLogin() {
  try { return Boolean(localStorage.getItem(logoutMarker)) }
  catch { return true }
}

function rememberLogout(signedOut: boolean) {
  try {
    if (signedOut) localStorage.setItem(logoutMarker, String(Date.now()))
    else localStorage.removeItem(logoutMarker)
  } catch { /* Sin almacenamiento local se pide elegir la cuenta. */ }
}

type State = Awaited<ReturnType<typeof inspectSession>>
  | { kind: 'checking' }
  | { kind: 'unavailable'; message: string }

type SessionActions = {
  state: State
  retry: () => void
  enter: (session: Session) => void
  leave: (onSuccess?: () => void) => Promise<void>
  signedOut: boolean
}

const Context = createContext<SessionActions | null>(null)

export function useSession() {
  const value = useContext(Context)
  if (!value) throw new Error('Sesión fuera del proveedor')
  return value
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ kind: 'checking' })
  const [signedOut, setSignedOut] = useState(skipAutomaticLogin)
  const revision = useRef(0)

  const check = useCallback(async (blocking: boolean) => {
    const request = ++revision.current
    if (blocking) setState({ kind: 'checking' })
    try {
      const next = await inspectSession()
      if (request === revision.current) setState(next)
    } catch (error) {
      if (request !== revision.current) return
      const message = error instanceof AccessError ? error.message : 'No se pudo comprobar tu sesión. Revisa tu conexión.'
      setState({ kind: 'unavailable', message })
    }
  }, [])

  useEffect(() => {
    void check(true)
    function update(event: StorageEvent) {
      if (event.key !== logoutMarker) return
      setSignedOut(Boolean(event.newValue))
      void check(true)
    }
    window.addEventListener('storage', update)
    return () => { revision.current++; window.removeEventListener('storage', update) }
  }, [check])

  useEffect(() => {
    if (state.kind !== 'active') return
    const remaining = Date.parse(state.session.expiresAt) - Date.now()
    const timer = window.setTimeout(() => void check(true), Math.max(1000, remaining))
    const visible = () => { if (document.visibilityState === 'visible') void check(false) }
    const restore = (event: PageTransitionEvent) => { if (event.persisted) void check(true) }
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('pageshow', restore)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('pageshow', restore)
    }
  }, [state, check])

  function enter(session: Session) {
    revision.current++
    rememberLogout(false)
    setSignedOut(false)
    setState({ kind: 'active', session })
  }

  async function leave(onSuccess?: () => void) {
    await signOut()
    onSuccess?.()
    revision.current++
    // Solo se guarda la preferencia para evitar One Tap al salir, nunca una credencial.
    rememberLogout(true)
    try { disableAutomaticLogin() } finally { window.location.replace('/login') }
  }

  const retry = useCallback(() => void check(true), [check])
  return (
    <Context.Provider value={{ state, signedOut, enter, leave, retry }}>
      {children}
    </Context.Provider>
  )
}
