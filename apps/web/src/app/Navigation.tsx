import { useState } from 'react'
import { NavLink } from 'react-router'
import {
  BookOpen, CalendarDays, ChevronDown, FolderKanban, House, IdCard,
  Palette, Settings, Users, type LucideIcon,
} from 'lucide-react'

type NavigationProps = {
  compact?: boolean
  onExpand?: () => void
  onNavigate?: () => void
}

export function Navigation({ compact, onExpand, onNavigate }: NavigationProps) {
  const [admin, setAdmin] = useState(false)
  const expanded = !compact && admin
  const row = `flex min-h-control w-full items-center gap-2 border-l-4 border-transparent py-2 text-left text-sm
    focus-visible:-outline-offset-2 ${compact ? 'justify-center pr-1' : 'px-3'}`
  const interactive = `${row} hover:bg-primary-soft hover:text-primary
    aria-[current=page]:border-primary aria-[current=page]:bg-nav-active
    aria-[current=page]:font-semibold aria-[current=page]:text-primary`

  function item(label: string, Icon: LucideIcon, to?: string) {
    const text = <>
      <Icon className="size-icon shrink-0" aria-hidden />
      <span className={compact ? 'sr-only' : ''}>{label}</span>
    </>
    const title = compact ? label : undefined
    return to
      ? <NavLink to={to} title={title} end={to === '/'} onClick={onNavigate} className={interactive}>{text}</NavLink>
      : <button type="button" disabled title={title} className={row + ' text-muted'}>{text}</button>
  }

  return (
    <nav aria-label="Principal" className="flex h-full flex-col">
      <div className="grid gap-1">
        {item('Inicio', House, '/')}
        {item('Gestión de Staff', Users)}
        {item('Gestión de Perfiles', IdCard)}
        {item('Gestión de Servicios', FolderKanban, '/services')}
      </div>
      <hr className="mx-4 my-4 border-divider" />
      <button
        type="button" aria-expanded={expanded} title={compact ? 'Administración' : undefined}
        className={row + ' hover:bg-primary-soft hover:text-primary'}
        onClick={() => {
          if (compact) onExpand?.()
          setAdmin(!expanded)
        }}
      >
        <Settings aria-hidden className="size-icon shrink-0" />
        <span className={compact ? 'sr-only' : ''}>Administración</span>
        {!compact && <ChevronDown aria-hidden className={`ml-auto size-icon-sm motion-safe:transition-transform ${expanded ? 'rotate-180' : ''}`} />}
      </button>
      {expanded && (
        <div className="scb-enter ml-6">
          {item('Gestión de Catálogos', BookOpen)}
          {item('Gestión de Días festivos', CalendarDays)}
        </div>
      )}
      {import.meta.env.DEV && (
        <div className="mt-auto pt-6">
          <hr className="mx-4 mb-3 border-divider" />
          <a href="/dev/design-system" className={interactive} title={compact ? 'Sistema de diseño' : undefined}>
            <Palette aria-hidden className="size-icon shrink-0" />
            <span className={compact ? 'sr-only' : ''}>Sistema de diseño</span>
          </a>
        </div>
      )}
    </nav>
  )
}
