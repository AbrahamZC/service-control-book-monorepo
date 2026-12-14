import { createServer } from 'node:http'
import { apiRequest, type AuthConfig } from './modules/auth/routes.js'

async function checkDatabase(check: () => Promise<boolean>) {
  let timer: NodeJS.Timeout | undefined
  try {
    return await Promise.race([
      check(),
      new Promise<boolean>(resolve => { timer = setTimeout(() => resolve(false), 4000) }),
    ])
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

export function createApp(check: () => Promise<boolean>, origin = process.env.CORS_ORIGIN, auth?: AuthConfig) {
  const allowed = origin?.trim().replace(/\/+$/, '')
  return createServer(async (req, res) => {
    const path = req.url?.split('?')[0]
    if (path?.startsWith('/api/')) return apiRequest(req, res, path, allowed, auth)
    function respond(code: number, status: string) {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ status }))
    }
    if (path !== '/health' && path !== '/health/db') return respond(404, 'not_found')
    res.setHeader('Vary', 'Origin')
    if (allowed && req.headers.origin === allowed) {
      res.setHeader('Access-Control-Allow-Origin', allowed)
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD')
      return respond(405, 'method_not_allowed')
    }
    if (path === '/health/db' && !await checkDatabase(check)) return respond(503, 'unavailable')
    respond(200, 'ok')
  })
}
