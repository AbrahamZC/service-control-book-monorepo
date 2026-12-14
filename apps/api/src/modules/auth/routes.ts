import type { IncomingMessage, ServerResponse } from 'node:http'
import type { ServiceCreated } from '../../integrations/n8n.js'
import type { JWTVerifyGetKey } from 'jose'
import { readJson, RequestError } from '../../http.js'
import { serviceRequest } from '../services/routes.js'
import { AuthError, domain, googleIdentity } from './google.js'
import { currentSession, hash, lifetime, revokeSession, secret, startSession, type Database } from './sessions.js'

export type AuthConfig = {
  database: () => Database
  schema?: string
  clientId?: string
  allowedDomain?: string
  keys?: JWTVerifyGetKey
  serviceCreated?: ServiceCreated
}

async function credential(req: IncomingMessage) {
  const body = await readJson(req, 16 * 1024)
  if (body && typeof body === 'object' && 'credential' in body
    && typeof body.credential === 'string' && body.credential) return body.credential
  throw new AuthError(400, 'invalid_request')
}

function cookie(req: IncomingMessage, name: string) {
  const value = req.headers.cookie?.split(';').map(part => part.trim())
    .find(part => part.startsWith(name + '='))?.slice(name.length + 1)
  return value && /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined
}

export async function apiRequest(req: IncomingMessage, res: ServerResponse, path: string,
  origin: string | undefined, config?: AuthConfig) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  function send(code: number, body?: unknown) {
    res.statusCode = code
    res.end(JSON.stringify(body))
  }

  try {
    const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin ?? '')
    if (!config || !origin || (!local && !origin.startsWith('https://'))) {
      throw new AuthError(503, 'auth_not_configured')
    }
    const write = req.method !== 'GET' && req.method !== 'HEAD'
    if ((write || req.headers.origin !== undefined) && req.headers.origin !== origin) {
      throw new AuthError(403, 'forbidden_origin')
    }
    const sessionCookie = local ? 'scb_session' : '__Host-scb_session'
    const loginCookie = local ? 'scb_login' : '__Host-scb_login'
    const issue = (name: string, value: string, age: number) =>
      `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${local ? '' : '; Secure'}`
    const token = cookie(req, sessionCookie)
    const method = path === '/api/auth/me' ? 'GET'
      : path === '/api/auth/google' || path === '/api/auth/logout' ? 'POST' : null
    if (method && req.method !== method) {
      res.setHeader('Allow', method)
      return send(405, { status: 'method_not_allowed' })
    }

    if (path === '/api/auth/logout') {
      if (token) await revokeSession(config.database(), token)
      res.setHeader('Set-Cookie', [issue(sessionCookie, '', 0), issue(loginCookie, '', 0)])
      return send(204)
    }

    const clientId = config.clientId?.trim()
    if (!clientId?.endsWith('.apps.googleusercontent.com') || (config.allowedDomain ?? domain).trim() !== domain) {
      throw new AuthError(503, 'auth_not_configured')
    }
    if (path === '/api/auth/google') {
      const jwt = await credential(req)
      const challenge = cookie(req, loginCookie)
      if (!challenge) throw new AuthError(401, 'invalid_credential')
      const identity = await googleIdentity(jwt, hash(challenge).toString('base64url'), clientId, config.keys)
      const result = await startSession(config.database(), identity, token)
      res.setHeader('Set-Cookie', [issue(sessionCookie, result.token, lifetime), issue(loginCookie, '', 0)])
      return send(200, result.session)
    }

    // Comprobar el Staff y la sesión antes de buscar cualquier recurso privado.
    const identity = token ? await currentSession(config.database(), token) : null
    if (!identity) {
      if (path !== '/api/auth/me') return send(401, { status: 'unauthenticated' })
      const challenge = cookie(req, loginCookie) ?? secret()
      res.setHeader('Set-Cookie', [issue(loginCookie, challenge, 900), issue(sessionCookie, '', 0)])
      return send(401, { status: 'unauthenticated', nonce: hash(challenge).toString('base64url'), clientId })
    }
    if (path === '/api/auth/me') return send(200, identity.session)
    await serviceRequest(req, path, config.database(), config.schema, identity.session.user.staffId, send,
      service => config.serviceCreated?.(service, identity.email, identity.session.user.name))
  } catch (error) {
    if (error instanceof RequestError) return send(error.code, { status: error.status, field: error.field })
    if (error instanceof AuthError) return send(error.code, { status: error.status })
    const code = (error as { code?: unknown })?.code
    console.error('[api]', typeof code === 'string' && /^P\d{4}$/.test(code) ? code : 'unavailable')
    send(503, { status: 'unavailable' })
  }
}
