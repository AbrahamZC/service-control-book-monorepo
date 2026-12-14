import { useEffect, useState } from 'react'
import { apiFetch } from '../../api/http'
import { useSession } from '../../app/Session'
import type { Service } from './model'

const errors: Record<string, string> = {
  duplicate_id: 'El ID ya está registrado, incluso si el servicio se dio de baja.',
  invalid_code: 'El código debe tener entre 1 y 100 letras o números.',
  invalid_field: 'Revisa los campos y las personas asignadas.',
  not_found: 'No encontramos el servicio. Es posible que se haya dado de baja.',
  access_denied: 'No tienes permiso para realizar esta acción.',
  payload_too_large: 'El formulario supera el tamaño admitido.',
  unauthenticated: 'Tu sesión venció. Vuelve a ingresar.',
}

export class ServiceError extends Error {
  constructor(readonly status: number, code?: string, readonly field?: string) {
    super(errors[code ?? ''] ?? 'No se pudo completar la operación. Vuelve a intentarlo.')
  }
}

function payload(service: Service) {
  const { name, type, businessId, annex, folder, status, budget, effort, milestones, log } = service
  return {
    name, type, businessId, annex, folder, status, budget, effort, milestones, log,
    participants: service.participants.map(({ staff, role, date }) => ({ staff, role, date })),
    team: service.team.map(({ staff, profile, days }) => ({ staff, profile, days })),
  }
}

export async function request<T>(path: string, method = 'GET', service?: Service, signal?: AbortSignal): Promise<T> {
  const response = await apiFetch(path, method, service && payload(service), signal)
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) throw new ServiceError(response.status, data?.status, data?.field)
  return data
}

export function message(error: unknown) {
  return error instanceof ServiceError ? error.message : 'Revisa la conexión y vuelve a intentarlo.'
}

export function useQuery<T>(path: string) {
  const { retry } = useSession()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ path: string; attempt: number; data?: T; error?: Error }>()
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    request<T>(path, 'GET', undefined, controller.signal)
      .then(data => { if (!controller.signal.aborted) setResult({ path, attempt, data }) })
      .catch(error => {
        if (controller.signal.aborted) return
        if (error instanceof ServiceError && error.status === 401) retry()
        else setResult({ path, attempt, error })
      })
    return () => controller.abort()
  }, [path, attempt, retry])
  const current = result?.path === path && result.attempt === attempt ? result : undefined
  return { data: current?.data, error: current?.error, reload: () => setAttempt(n => n + 1) }
}
