import { createRoot } from 'react-dom/client'
import { Card } from './design-system/components'
import { HealthCheck } from './features/home/HealthCheck'
import './design-system/tokens/theme.css'

function App() {
  return (
    <div className="min-h-dvh">
      <header className="flex h-header items-center gap-4 bg-primary px-6 text-surface">
        <span className="text-xl font-semibold tracking-wide">GAPSI</span>
        <span className="border-l border-white/50 pl-4">SCB</span>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Card>
          <p className="text-sm font-semibold text-primary">En preparación</p>
          <h1 className="mt-2 text-4xl font-semibold">Service Control Book</h1>
          <HealthCheck />
        </Card>
      </main>
    </div>
  )
}

const root = createRoot(document.getElementById('root')!)
if (import.meta.env.DEV && location.pathname.replace(/\/$/, '') === '/dev/design-system') {
  import('./design-system/catalog/Catalog').then(({ Catalog }) => root.render(<Catalog />))
} else {
  root.render(<App />)
}
