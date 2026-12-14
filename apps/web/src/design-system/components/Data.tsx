import type { ComponentProps } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton } from './Actions'

export function Table({ caption, children, className = '', ...props }: ComponentProps<'table'> & { caption: string }) {
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="overflow-x-auto rounded-control border border-divider">
      <table {...props} className={`w-full text-left text-xs [&_th]:h-action [&_th]:bg-canvas [&_th]:px-4
        [&_th]:text-sm [&_th]:font-semibold [&_td]:h-row [&_td]:border-t [&_td]:border-divider [&_td]:px-4 ${className}`}>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  )
}

type PaginationProps = {
  page: number
  pages: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pages, onPageChange }: PaginationProps) {
  if (pages < 2) return null
  return (
    <nav aria-label="Paginación" className="flex items-center justify-end gap-2 text-sm">
      <span aria-live="polite">Página {page} de {pages}</span>
      <IconButton label="Página anterior" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft /></IconButton>
      <IconButton label="Página siguiente" disabled={page >= pages} onClick={() => onPageChange(page + 1)}><ChevronRight /></IconButton>
    </nav>
  )
}
