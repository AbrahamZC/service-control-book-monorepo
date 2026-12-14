import { useEffect, useState, type ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { CircleUserRound, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Drawer } from '../design-system/components'
import logo from '../assets/logo-gapsi.png'
import { Navigation } from './Navigation'

function Header({ menu, userName }: { menu?: ReactNode; userName?: string }) {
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
      {menu && (userName ? (
        <span className="ml-auto flex min-w-0 items-center gap-2 text-sm font-semibold">
          <CircleUserRound className="size-icon-lg shrink-0" aria-hidden />
          <span className="truncate">{userName}</span>
        </span>
      ) : (
        <Link to="/login" className="ml-auto flex min-h-control items-center gap-2 rounded-control px-1 text-sm
          font-semibold hover:bg-white/10 focus-visible:outline-white sm:px-3">
          <CircleUserRound className="size-icon-lg shrink-0" aria-hidden />
          <span className="max-[355px]:sr-only">Iniciar sesión</span>
        </Link>
      ))}
    </header>
  )
}

export function PublicLayout() {
  return (
    <>
      <Header />
      <main tabIndex={-1} id="contenido" className="mx-auto max-w-xl px-4 py-12 outline-none sm:py-24">
        <Outlet />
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

export function AppLayout() {
  const [compact, setCompact] = useState(false)
  const { pathname } = useLocation()
  const label = compact ? 'Expandir menú' : 'Contraer menú'
  const SidebarIcon = compact ? PanelLeftOpen : PanelLeftClose

  return (
    <>
      <Header menu={<>
        <button type="button" aria-label={label} title={label} aria-expanded={!compact}
          aria-controls="sidebar" className={control + ' hidden lg:grid'} onClick={() => setCompact(!compact)}>
          <SidebarIcon className="size-icon-lg" aria-hidden />
        </button>
        <MobileNavigation key={pathname} />
      </>} />
      <div className="flex">
        <aside id="sidebar" className={`sticky top-header hidden h-[calc(100dvh-var(--spacing-header))] shrink-0 overflow-y-auto
          bg-surface py-5 shadow-panel lg:block ${compact ? 'w-16' : 'w-sidebar'}`}>
          <Navigation compact={compact} onExpand={() => setCompact(false)} />
        </aside>
        <main id="contenido" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[66rem] px-4 py-6 outline-none sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </>
  )
}
