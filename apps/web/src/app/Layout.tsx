import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { CircleUserRound, LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Drawer, Spinner, Toast } from '../design-system/components'
import { useSession } from './Session'
import logo from '../assets/logo-gapsi.png'
import { Navigation } from './Navigation'

export type ExitGuard = { confirm: () => boolean; release: () => void }

function Account({ name, guard }: { name: string; guard?: () => ExitGuard | null }) {
  const { leave } = useSession()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  async function logout() {
    const pending = guard?.()
    if (pending && !pending.confirm()) return
    setBusy(true)
    setFailed(false)
    try { await leave(pending?.release) } catch { setFailed(true); setBusy(false) }
  }
  return (
    <div className="ml-auto flex min-w-0 items-center gap-2 text-sm font-semibold">
      <CircleUserRound className="hidden size-icon-lg shrink-0 sm:block" aria-hidden />
      <span title={name} className="truncate">{name}</span>
      <span className="mx-1 hidden h-5 border-l border-white/50 sm:block" />
      <button type="button" title="Cerrar sesión" aria-label="Cerrar sesión"
        className="flex min-h-control shrink-0 items-center justify-center gap-2 rounded-control px-2 hover:bg-white/10 focus-visible:outline-white"
        disabled={busy} aria-busy={busy} onClick={logout}>
        {busy ? <Spinner /> : <LogOut aria-hidden className="size-icon" />}
        <span className="hidden md:block">Cerrar sesión</span>
      </button>
      {failed && <Toast tone="error" onDismiss={() => setFailed(false)}>
        No pudimos confirmar el cierre de sesión. Vuelve a intentarlo.
      </Toast>}
    </div>
  )
}

function Header({ menu, userName, guard }: { menu?: ReactNode; userName?: string; guard?: () => ExitGuard | null }) {
  return (
    <header className="sticky top-0 z-20 flex h-header items-center gap-2 bg-primary px-3 text-surface sm:gap-4 sm:pr-8">
      <a className="absolute left-3 -translate-y-24 rounded-control bg-surface p-2 text-primary focus:translate-y-0"
        href="#contenido">Saltar al contenido</a>
      {menu}
      <Link to="/" aria-label="GAPSI · Inicio"
        className="flex shrink-0 items-center gap-5 rounded-control focus-visible:outline-white">
        <img src={logo} alt="GAPSI" className="h-11 w-auto sm:h-12" />
        <span className="hidden border-l border-white/50 pl-5 text-xl font-semibold sm:block">Service Control Book</span>
        <span className="border-l border-white/50 pl-3 font-semibold sm:hidden">SCB</span>
      </Link>
      {userName && <Account name={userName} guard={guard} />}
    </header>
  )
}

export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <>
      <Header />
      <main tabIndex={-1} id="contenido" className="mx-auto grid min-h-[calc(100dvh-var(--spacing-header))] max-w-[60rem] items-center px-4 py-8 outline-none sm:px-8">
        {children ?? <Outlet />}
      </main>
    </>
  )
}

const control = 'size-control shrink-0 place-items-center rounded-control hover:bg-white/10 focus-visible:outline-white'

function MobileNavigation() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [open])

  return (
    <>
      <button type="button" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={open}
        className={control + ' grid lg:hidden'} onClick={() => setOpen(true)}>
        <Menu className="size-icon-lg" aria-hidden />
      </button>
      <Drawer placement="left" open={open} title="Menú principal" onClose={() => setOpen(false)}>
        <Navigation onNavigate={() => setOpen(false)} />
      </Drawer>
    </>
  )
}

export function AppLayout({ userName }: { userName: string }) {
  const exitGuard = useRef<ExitGuard | null>(null)
  const [compact, setCompact] = useState(false)
  const { pathname } = useLocation()
  const label = compact ? 'Expandir menú' : 'Contraer menú'
  const SidebarIcon = compact ? PanelLeftOpen : PanelLeftClose

  return (
    <>
      <Header userName={userName} guard={() => exitGuard.current} menu={<>
        <button type="button" aria-label={label} title={label} aria-expanded={!compact}
          aria-controls="sidebar" className={control + ' hidden lg:grid'} onClick={() => setCompact(!compact)}>
          <SidebarIcon className="size-icon-lg" aria-hidden />
        </button>
        <MobileNavigation key={pathname} />
      </>} />
      <div className="flex">
        <aside id="sidebar" className={`sticky top-header hidden h-[calc(100dvh-var(--spacing-header))] shrink-0 overflow-y-auto
          overflow-x-hidden bg-surface py-5 shadow-panel motion-safe:transition-[width] motion-safe:duration-200 lg:block ${compact ? 'w-16' : 'w-sidebar'}`}>
          <Navigation compact={compact} onExpand={() => setCompact(false)} />
        </aside>
        <main id="contenido" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[66rem] px-4 py-6 outline-none sm:p-8 lg:p-10">
          <Outlet context={exitGuard} />
        </main>
      </div>
    </>
  )
}
