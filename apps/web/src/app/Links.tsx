import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { primaryAction } from '../design-system/components'

type LinkProps = { to: string; children: ReactNode }

export function ActionLink({ to, state, children }: LinkProps & { state?: unknown }) {
  return <Link to={to} state={state} className={primaryAction}>{children}</Link>
}

export function BackLink({ to, children }: LinkProps) {
  return (
    <Link to={to} className="inline-flex min-h-control items-center gap-2 rounded-control text-sm font-semibold text-primary hover:underline">
      <ArrowLeft className="size-icon" aria-hidden />{children}
    </Link>
  )
}
