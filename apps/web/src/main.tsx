import { createRoot } from 'react-dom/client'
import './design-system/tokens/theme.css'

function App() {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="flex h-16 items-center gap-4 bg-primary px-6 text-white">
        <span className="text-xl font-semibold tracking-wide">GAPSI</span>
        <span className="border-l border-white/50 pl-4">SCB</span>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-16">
        <section className="rounded-lg bg-white p-6 shadow-panel sm:p-10">
          <p className="text-sm font-semibold text-primary">En preparación</p>
          <h1 className="mt-2 text-[32px] leading-[1.3] font-semibold">Service Control Book</h1>
          <p className="mt-4">Próximamente podrás registrar y consultar los servicios de GAPSI desde aquí.</p>
        </section>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
