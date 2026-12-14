import { useState } from 'react'
import { Cloud, Database, RefreshCw } from 'lucide-react'
import { Alert, Button, Card } from '../../design-system/components'

const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
const services = [
  { name: 'API', provider: 'Render', icon: Cloud, path: '/health' },
  { name: 'PostgreSQL', provider: 'Supabase', icon: Database, path: '/health/db' },
]

async function probe(path: string) {
  try {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(90000) })
    if (response.status === 503) return 'No disponible'
    if (!response.ok) return 'Error HTTP ' + response.status
    return (await response.json())?.status === 'ok' ? 'Conectado' : 'Respuesta inesperada'
  } catch {
    return 'Sin respuesta válida'
  }
}

export function HealthCheck() {
  const [states, setStates] = useState<string[]>(() => services.map(() => 'Sin comprobar'))
  const busy = states.includes('Comprobando…')

  function check() {
    setStates(services.map(() => 'Comprobando…'))
    services.forEach(async ({ path }, index) => {
      const result = await probe(path)
      setStates(previous => previous.map((value, i) => i === index ? result : value))
    })
  }

  return (
    <Card aria-labelledby="health-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="health-heading" className="text-lg font-semibold">Estado de la conexión</h2>
        <Button compact variant="secondary" disabled={!base} loading={busy} onClick={check} className="w-full sm:w-auto">
          {!busy && <RefreshCw aria-hidden className="mr-1 size-icon-sm" />}
          {busy ? 'Comprobando…' : 'Comprobar conexión'}
        </Button>
      </div>
      <dl aria-live="polite" className="grid divide-y divide-divider border-t border-divider lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        {services.map(({ name, provider, icon: Icon, path }, index) => {
          const state = states[index]
          const color = state === 'Conectado' ? 'text-success'
            : state === 'Sin comprobar' || state === 'Comprobando…' ? 'text-muted' : 'text-error-text'
          return (
            <div key={path} className="flex flex-wrap items-center justify-between gap-2 pt-5 pb-5 last:pb-0 lg:pb-0 lg:first:pr-6 lg:last:pl-6">
              <dt className="flex items-center gap-3">
                <span className="grid size-control place-items-center rounded-panel bg-primary-soft text-primary">
                  <Icon aria-hidden className="size-icon-lg" />
                </span>
                <span className="font-semibold">{name}<span className="block text-sm font-normal">{provider}</span></span>
              </dt>
              <dd className={`flex items-center gap-2 text-sm ${color}`}>
                <span className="size-2 rounded-full bg-current" />{state}
              </dd>
            </div>
          )
        })}
      </dl>
      {!base && (
        <div className="mt-3">
          <Alert tone={import.meta.env.DEV ? 'info' : 'error'}>
            {import.meta.env.DEV
              ? 'Para comprobar la conexión en local, configura VITE_API_URL.'
              : 'Falta configurar VITE_API_URL en el frontend.'}
          </Alert>
        </div>
      )}
      {busy && <p className="mt-3 text-sm">El primer inicio de Render puede tardar un minuto.</p>}
    </Card>
  )
}
