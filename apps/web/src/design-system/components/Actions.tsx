import type { ComponentProps, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

export function Spinner({ label }: { label?: string }) {
  return (
    <span role={label ? 'status' : undefined} className="inline-flex items-center gap-2">
      <LoaderCircle aria-hidden className="size-icon motion-safe:animate-spin" />
      {label}
    </span>
  )
}

const variants = {
  primary: 'bg-primary text-surface not-disabled:hover:bg-primary-hover disabled:bg-primary-disabled',
  secondary: 'bg-surface border border-primary text-primary enabled:hover:bg-primary-soft disabled:opacity-50',
  text: 'text-primary enabled:hover:bg-primary-soft disabled:opacity-50',
}

const base = 'inline-flex items-center justify-center gap-1 rounded-control px-8 py-2 text-base transition-colors'
export const primaryAction = `${base} min-h-action ${variants.primary}`

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variants
  compact?: boolean
  loading?: boolean
}

export function Button({
  variant = 'primary', type = 'button', compact, loading, disabled, children, className = '', ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      className={`${base} ${compact ? 'min-h-control' : 'min-h-action'} ${variants[variant]} ${className}`}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}

type IconButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  label: string
  children: ReactNode
}

export function IconButton({ label, className = '', type = 'button', children, ...props }: IconButtonProps) {
  return (
    <button {...props} type={type} aria-label={label} title={label}
      className={`inline-grid size-control shrink-0 place-items-center rounded-control text-primary
        enabled:hover:bg-primary-soft disabled:opacity-40 ${className}`}>
      <span aria-hidden className="[&>svg]:size-icon">{children}</span>
    </button>
  )
}
