import type { IncomingMessage } from 'node:http'
import { readJson, RequestError } from '../../http.js'
import type { Database } from '../auth/sessions.js'
import { getLookups } from '../lookups/lookups.js'
import { type CreatedService, detail, list, remove, save } from './services.js'

export async function serviceRequest(req: IncomingMessage, path: string, db: Database, schema: string | undefined,
  staffId: string, send: (code: number, data?: unknown) => void, onCreated: (service: CreatedService) => void) {
  const collection = path === '/api/services'
  const byCode = path === '/api/services/by-code'
  const lookups = path === '/api/lookups'
  const id = /^\/api\/services\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/i.exec(path)?.[1]
  if (!collection && !lookups && !id && !byCode) throw new RequestError(404, 'not_found')
  if (schema !== 'scb_demo') throw new RequestError(403, 'access_denied')
  if (req.method === 'GET') {
    if (lookups) return send(200, await getLookups(db))
    if (id) return send(200, await detail(db, id, staffId))
    const params = new URLSearchParams(req.url?.split('?')[1])
    if (byCode) {
      const businessId = params.get('code')?.trim()
      if (!businessId || !/^[\p{L}\p{N}]{1,100}$/u.test(businessId)) throw new RequestError(400, 'invalid_code')
      const row = await db.service.findUnique({ where: { businessId }, select: { id: true, deletedAt: true } })
      return send(200, { id: row && !row.deletedAt ? row.id : null, reserved: !!row?.deletedAt })
    }
    return send(200, await list(db, params, staffId))
  }
  if (id && req.method === 'DELETE') {
    await remove(db, id, staffId)
    return send(204)
  }
  if ((collection && req.method === 'POST') || (id && req.method === 'PUT')) {
    const data = await readJson(req, 2 * 1024 * 1024)
    const result = await save(db, data, staffId, id)
    // save solo resuelve después de confirmar la transacción.
    if (result.created) onCreated(result.created)
    return send(id ? 200 : 201, { id: result.id })
  }
  throw new RequestError(405, 'method_not_allowed')
}
