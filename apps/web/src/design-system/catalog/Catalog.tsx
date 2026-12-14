import { useEffect, useState } from 'react'
import { ArrowUpRight, Layers, LayoutList, MessagesSquare, MousePointerClick, Palette, RotateCcw, Table2 } from 'lucide-react'
import { Foundations } from './Foundations'
import { Forms } from './Forms'
import { Actions, Data, Feedback } from './Examples'

const sections = [
  { id: 'formularios', label: 'Formularios', icon: LayoutList, view: Forms },
  { id: 'botones', label: 'Botones', icon: MousePointerClick, view: Actions },
  { id: 'tablas', label: 'Tablas', icon: Table2, view: Data },
  { id: 'mensajes', label: 'Mensajes y paneles', icon: MessagesSquare, view: Feedback },
  { id: 'fundamentos', label: 'Fundamentos', icon: Palette, view: Foundations },
]

export function Catalog() {
  const [hash, setHash] = useState(location.hash)
  const [revision, setRevision] = useState(0)
  const current = sections.find(item => '#' + item.id === hash) ?? sections[0]
  const View = current.view

  useEffect(() => {
    document.title = 'Sistema de diseño · GAPSI'
    const onChange = () => setHash(location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return (
    <>
      <header className="bg-primary text-surface">
        <div className="mx-auto flex h-header max-w-6xl items-center gap-4 px-4 sm:px-8">
          <span className="flex items-center gap-2 text-xl font-semibold tracking-wide">
            <Layers aria-hidden className="size-icon-lg" />GAPSI
          </span>
          <span className="hidden border-l border-white/50 pl-4 text-base sm:block">Service Control Book</span>
          <a href="/" className="ml-auto flex items-center gap-2 rounded-control py-2 text-sm hover:underline focus-visible:outline-white">
            Ir a la portada <ArrowUpRight aria-hidden className="size-icon-sm" />
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-7 pb-16 sm:px-8 sm:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl font-semibold">Sistema de diseño</h1>
          <button type="button" onClick={() => setRevision(v => v + 1)}
            className="inline-flex min-h-control items-center gap-2 rounded-control text-sm font-semibold text-primary hover:underline">
            <RotateCcw aria-hidden className="size-icon-sm" /> Restablecer ejemplos
          </button>
        </div>
        <nav aria-label="Secciones del catálogo"
          className="mt-5 mb-7 flex flex-wrap gap-x-5 gap-y-1 border-b border-divider sm:gap-x-8">
          {sections.map(({ id, label, icon: Icon }) => (
            <a key={id} href={'#' + id} aria-current={current.id === id ? 'page' : undefined}
              className="flex min-h-action items-center gap-2 border-b-[3px] border-transparent text-sm font-semibold
                hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary">
              <Icon aria-hidden className="size-icon" />{label}
            </a>
          ))}
        </nav>
        <View key={revision} />
      </main>
    </>
  )
}
