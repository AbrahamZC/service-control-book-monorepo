import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from 'jose'

const signingKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
export const domain = 'grupoasesores.com.mx'

export class AuthError extends Error {
  constructor(readonly code: number, readonly status: string) {
    super(status)
  }
}

export function corporateEmail(value: unknown): value is string {
  return typeof value === 'string' && /^[^@\s]+@grupoasesores\.com\.mx$/i.test(value)
}

export async function googleIdentity(credential: string, nonce: string, clientId: string,
  keys: JWTVerifyGetKey = signingKeys) {
  const { payload } = await jwtVerify(credential, keys, {
    algorithms: ['RS256'],
    audience: clientId,
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    requiredClaims: ['sub', 'exp', 'iat', 'nonce'],
    maxTokenAge: '1h',
    clockTolerance: 0,
  }).catch((error: unknown) => {
    if (error instanceof errors.JOSEError && !(error instanceof errors.JWKSTimeout)
      && error.code !== 'ERR_JOSE_GENERIC') throw new AuthError(401, 'invalid_credential')
    throw new AuthError(503, 'google_unavailable')
  })
  if (payload.nonce !== nonce || typeof payload.sub !== 'string' || !payload.sub.trim()
    || payload.aud !== clientId || (payload.azp !== undefined && payload.azp !== clientId)) {
    throw new AuthError(401, 'invalid_credential')
  }
  if (payload.hd !== domain || payload.email_verified !== true || !corporateEmail(payload.email)) {
    throw new AuthError(403, 'access_denied')
  }
  return { sub: payload.sub, email: payload.email.toLowerCase() }
}
