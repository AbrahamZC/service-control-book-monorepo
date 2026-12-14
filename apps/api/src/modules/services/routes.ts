import type { IncomingMessage } from 'node:http'
import { readJson, RequestError } from '../../http.js'
import type { Database } from '../auth/sessions.js'
import { getLookups } from '../lookups/lookups.js'
import { detail, list, remove, save } from './services.js'

export async function serviceRequest(req: IncomingMessage, path: string, db: Database, schema: string | undefined,
  staffId: string, send: (code: number, data?: unknown) => void) {
  const collection = path === '/api/services'
  const lookups = path === '/api/lookups'
  const id = /^\/api\/services\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/i.exec(path)?.[1]
  if (!collection && !lookups && !id) throw new RequestError(404, 'not_found')
  if (schema !== 'scb_demo') throw new RequestError(403, 'access_denied')
  if (req.method === 'GET') {
    if (lookups) return send(200, await getLookups(db))
    if (id) return send(200, await detail(db, id, staffId))
    return send(200, await list(db, new URLSearchParams(req.url?.split('?')[1]), staffId))
  }
  if (id && req.method === 'DELETE') {
    await remove(db, id, staffId)
    return send(204)
  }
  if ((collection && req.method === 'POST') || (id && req.method === 'PUT')) {
    const data = await readJson(req, 2 * 1024 * 1024)
    return send(id ? 200 : 201, await save(db, data, staffId, id))
  }
  throw new RequestError(405, 'method_not_allowed')
}
