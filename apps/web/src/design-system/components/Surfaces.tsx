import { useId, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './Actions'

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return <section {...props} className={`min-w-0 rounded-panel bg-surface p-5 shadow-panel sm:p-6 ${className}`} />
}

type ModalProps = {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  footer?: ReactNode
}

function Modal({ open, title, children, onClose, footer, side }: ModalProps & { side?: 'left' | 'right' }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [open])

  if (!open) return null
  return (
    <dialog
      ref={ref}
      data-panel={side ?? 'center'}
      aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => {
        if (side !== 'left' || event.target !== event.currentTarget) return
        if (event.clientX > event.currentTarget.getBoundingClientRect().right) onClose()
      }}
      className={`fixed flex flex-col bg-surface text-ink shadow-panel backdrop:bg-overlay ${side
        ? 'my-0 h-dvh max-h-dvh ' + (side === 'left'
          ? 'mr-auto ml-0 w-72 max-w-[calc(100%-2rem)]' : 'mr-0 ml-auto w-panel max-w-full')
        : 'm-auto w-panel max-h-[90dvh] max-w-[calc(100%-2rem)] rounded-panel'}`}
    >
      <div className={`flex items-center justify-between gap-3 pr-3 pl-6 ${side
        ? 'border-b-2 border-primary py-4' : 'border-b border-divider py-3'}`}>
        <h2 className="text-lg font-semibold text-primary" id={titleId}>{title}</h2>
        <IconButton label="Cerrar" onClick={onClose}><X /></IconButton>
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto ${side === 'left' ? 'py-4' : 'p-6'}`}>{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-divider p-6">{footer}</div>}
    </dialog>
  )
}

export function Dialog(props: ModalProps) {
  return <Modal {...props} />
}

export function Drawer({ placement = 'right', ...props }: ModalProps & { placement?: 'left' | 'right' }) {
  return <Modal {...props} side={placement} />
}
