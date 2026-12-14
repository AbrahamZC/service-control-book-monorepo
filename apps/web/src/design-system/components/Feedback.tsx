import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { IconButton } from './Actions'

const tones = {
  info: { icon: Info, style: 'bg-primary-soft text-primary' },
  success: { icon: CircleCheck, style: 'bg-success-surface text-success' },
  warning: { icon: TriangleAlert, style: 'bg-warning-surface text-warning' },
  error: { icon: CircleAlert, style: 'bg-error-surface text-error-text' },
}

type NoticeProps = {
  tone?: keyof typeof tones
  children: ReactNode
  onDismiss?: () => void
}

export function Alert({ tone = 'info', children, onDismiss }: NoticeProps) {
  const { icon: Icon, style } = tones[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'}
      className={`flex min-h-action items-center gap-2 rounded-control px-4 py-1 text-xs font-semibold ${style}`}>
      <Icon aria-hidden className="size-icon shrink-0" />
      <span className="flex-1 wrap-anywhere">{children}</span>
      {onDismiss && <IconButton label="Cerrar aviso" onClick={onDismiss} className="text-current"><X /></IconButton>}
    </div>
  )
}

export function Toast(props: NoticeProps & { onDismiss: () => void }) {
  return (
    <div className="fixed right-4 bottom-4 left-4 z-50 rounded-control shadow-panel sm:left-auto sm:w-panel">
      <Alert {...props} />
    </div>
  )
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 p-6 text-center">
      <span aria-hidden className="grid size-action place-items-center rounded-full bg-primary-soft text-primary">{icon}</span>
      <p className="text-lg font-semibold">{title}</p>
      {children}
    </div>
  )
}
