import { useState } from 'react'
import { Alert, Button } from '../../design-system/components'

const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
const services = [
  { name: 'API · Render', path: '/health' },
  { name: 'PostgreSQL · Supabase', path: '/health/db' },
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
    <section className="mt-8" aria-label="Estado de la conexión">
      <dl aria-live="polite" className="divide-y divide-divider border-y border-divider">
        {services.map(({ name, path }, index) => {
          const state = states[index]
          const color = state === 'Conectado' ? 'text-success'
            : state === 'Sin comprobar' || state === 'Comprobando…' ? 'text-muted' : 'text-error-text'
          return (
            <div key={path} className="flex flex-wrap items-center justify-between gap-2 py-4">
              <dt className="font-semibold">{name}</dt>
              <dd className={color}>{state}</dd>
            </div>
          )
        })}
      </dl>
      <Button disabled={!base} loading={busy} onClick={check} className="mt-6 w-full sm:w-auto">
        {busy ? 'Comprobando…' : 'Comprobar conexión'}
      </Button>
      {!base && <div className="mt-3"><Alert tone="error">Falta configurar VITE_API_URL en el frontend.</Alert></div>}
      {busy && <p className="mt-3 text-sm">El primer inicio de Render puede tardar un minuto.</p>}
    </section>
  )
}
