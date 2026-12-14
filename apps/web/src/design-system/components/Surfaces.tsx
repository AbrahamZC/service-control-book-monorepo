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

function Modal({ open, title, children, onClose, footer, side }: ModalProps & { side?: boolean }) {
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
      aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose() }}
      className={`fixed flex w-panel flex-col bg-surface text-ink shadow-panel backdrop:bg-overlay ${side
        ? 'my-0 mr-0 ml-auto h-dvh max-h-dvh max-w-full'
        : 'm-auto max-h-[90dvh] max-w-[calc(100%-2rem)] rounded-panel'}`}
    >
      <div className={`flex items-center justify-between gap-3 pr-3 pl-6 ${side
        ? 'border-b-2 border-primary py-4' : 'border-b border-divider py-3'}`}>
        <h2 className="text-lg font-semibold text-primary" id={titleId}>{title}</h2>
        <IconButton label="Cerrar" onClick={onClose}><X /></IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-divider p-6">{footer}</div>}
    </dialog>
  )
}

export function Dialog(props: ModalProps) {
  return <Modal {...props} />
}

export function Drawer(props: ModalProps) {
  return <Modal {...props} side />
}
