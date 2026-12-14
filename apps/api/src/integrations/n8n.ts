import { setTimeout as delay } from 'node:timers/promises'
import { corporateEmail } from '../modules/auth/google.js'
import type { CreatedService } from '../modules/services/services.js'

export type ServiceCreated = (service: CreatedService, recipient: string, creatorName: string) => void
type Config = { N8N_WEBHOOK_URL?: string; N8N_WEBHOOK_TOKEN?: string; CORS_ORIGIN?: string }

// El único destino permitido procede de la configuración del servidor.
export function serviceWebhook(env: Config, post: typeof fetch = fetch) {
  const endpoint = env.N8N_WEBHOOK_URL?.trim()
  if (!endpoint) return
  const token = env.N8N_WEBHOOK_TOKEN?.trim()
  const origin = env.CORS_ORIGIN?.trim().replace(/\/+$/, '')
  try {
    const target = new URL(endpoint)
    if (target.protocol !== 'https:' || target.username || target.password || target.hash ||
      !origin || new URL(origin).origin !== origin ||
      !(origin.startsWith('https://') || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) ||
      (token && !/^[\x21-\x7e]+$/.test(token))) throw new Error()
  } catch {
    console.error('[n8n] Configuración inválida. Avisos desactivados.')
    return
  }

  async function deliver(service: CreatedService, recipient: string, creatorName: string) {
    if (!corporateEmail(recipient) || /[,;<>]/.test(recipient)) throw new Error()
    const serviceId = service.id
    const eventId = 'service.created:' + serviceId
    const url = new URL('/services', origin)
    url.searchParams.set('id', serviceId)
    const body = JSON.stringify({
      event: 'service.created', eventId, recipient, serviceId, serviceUrl: url.href,
      serviceName: service.name, businessId: service.businessId ?? '', serviceType: service.typeLabel,
      creatorName, createdAt: service.createdAt.toISOString(),
    })
    const headers = {
      'Content-Type': 'application/json', 'Idempotency-Key': eventId,
      ...(token && { 'X-SCB-Token': token }),
    }
    for (const wait of [0, 500, 2000]) {
      if (wait) await delay(wait)
      try {
        const response = await post(endpoint!, {
          method: 'POST', headers, body, redirect: 'manual', signal: AbortSignal.timeout(4000),
        })
        void response.body?.cancel().catch(() => {})
        if (response.ok) return
        if (response.status < 500 && ![408, 429].includes(response.status)) break
      } catch {
        // No registrar errores de transporte que puedan contener la URL o los encabezados.
      }
    }
    throw new Error()
  }

  const pending = new Set<Promise<void>>()
  const notify: ServiceCreated = (service, recipient, creatorName) => {
    const task = deliver(service, recipient, creatorName)
      .catch(() => console.error('[n8n] Aviso de alta sin confirmar', service.id))
      .finally(() => pending.delete(task))
    pending.add(task)
  }
  return { notify, drain: () => Promise.all(pending) }
}
