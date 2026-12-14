export type Session = {
  user: { id: string; staffId: string; name: string }
  expiresAt: string
}
export type Challenge = { clientId: string; nonce: string }

export class AccessError extends Error {}

async function request(endpoint: string, body?: object) {
  return fetch('/api/auth/' + endpoint, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(90000),
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
}

function readSession(data: Session) {
  if (!data?.user?.name || !data.user.id || !data.user.staffId || !Number.isFinite(Date.parse(data.expiresAt))) {
    throw new Error('Respuesta de sesión inválida')
  }
  return data
}

export async function inspectSession() {
  const response = await request('me')
  const data = await response.json()
  if (response.ok) return { kind: 'active' as const, session: readSession(data) }
  if (response.status === 401 && data.nonce && data.clientId) {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || data.clientId
    if (clientId !== data.clientId) throw new AccessError('La web y la API usan clientes distintos de Google.')
    return { kind: 'guest' as const, challenge: { nonce: String(data.nonce), clientId: String(clientId) } }
  }
  if (data.status === 'auth_not_configured') throw new AccessError('Falta configurar el acceso de Google en la API.')
  throw new Error('Sesión no disponible')
}

export async function signIn(credential: string) {
  const response = await request('google', { credential })
  const data = await response.json()
  if (response.ok) return readSession(data)
  if (data.status === 'access_denied') {
    throw new AccessError('Esta cuenta no tiene acceso. Usa tu correo de GAPSI registrado en Staff activo.')
  }
  if (response.status === 401) throw new AccessError('La validación de Google venció o no es válida. Vuelve a intentarlo.')
  if (data.status === 'forbidden_origin') throw new AccessError('La API no permite el acceso desde este sitio.')
  throw new Error('No se pudo iniciar sesión')
}

export async function signOut() {
  const response = await request('logout', {})
  if (response.status !== 204) throw new Error('Cierre de sesión sin confirmar')
}
