import { useState } from 'react'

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
      <dl aria-live="polite" className="divide-y divide-gray-200 border-y border-gray-200">
        {services.map(({ name, path }, index) => {
          const state = states[index]
          const color = state === 'Conectado' ? 'text-emerald-700'
            : state === 'Sin comprobar' || state === 'Comprobando…' ? 'text-gray-600' : 'text-red-800'
          return (
            <div key={path} className="flex flex-wrap items-center justify-between gap-2 py-4">
              <dt className="font-semibold">{name}</dt>
              <dd className={color}>{state}</dd>
            </div>
          )
        })}
      </dl>
      <button type="button" disabled={busy || !base} onClick={check}
        className="mt-6 h-12 w-full cursor-pointer rounded bg-primary px-8 text-white hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60 sm:w-auto">
        {busy ? 'Comprobando…' : 'Comprobar conexión'}
      </button>
      {!base && <p className="mt-3 text-red-800">Falta configurar VITE_API_URL en el frontend.</p>}
      {busy && <p className="mt-3 text-sm">El primer inicio de Render puede tardar un minuto.</p>}
    </section>
  )
}
