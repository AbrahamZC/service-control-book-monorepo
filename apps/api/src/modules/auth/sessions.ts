import { createHash, randomBytes } from 'node:crypto'
import type { createDatabase } from '../../db/client.js'
import { AuthError, corporateEmail } from './google.js'

export type Database = ReturnType<typeof createDatabase>
export const lifetime = 7 * 24 * 60 * 60
export const secret = () => randomBytes(32).toString('base64url')
export const hash = (value: string) => createHash('sha256').update(value).digest()

// Estas columnas también están disponibles para el rol de ejecución scb_api.
const staffFields = { id: true, active: true, firstNames: true, lastNames: true, email: true } as const

function profile(id: string, staff: { id: string; firstNames: string; lastNames: string }) {
  return { id, staffId: staff.id, name: `${staff.firstNames} ${staff.lastNames}` }
}

export async function startSession(db: Database, identity: { sub: string; email: string }, previous?: string) {
  return db.$transaction(async tx => {
    // Prisma usa ILIKE para la comparación insensible a mayúsculas.
    const email = identity.email.replace(/[\\%_]/g, '\\$&')
    const staff = await tx.staff.findFirst({
      where: { active: true, email: { equals: email, mode: 'insensitive' } }, select: staffFields,
    })
    if (staff?.email?.toLowerCase() !== identity.email) throw new AuthError(403, 'access_denied')

    // Las dos claves únicas evitan reasignaciones y altas simultáneas duplicadas.
    await tx.user.createMany({ data: [{ googleSub: identity.sub, staffId: staff.id }], skipDuplicates: true })
    const user = await tx.user.findUnique({ where: { googleSub: identity.sub }, select: { id: true, staffId: true } })
    if (user?.staffId !== staff.id) throw new AuthError(403, 'access_denied')

    if (previous) await tx.session.updateMany({
      where: { tokenHash: hash(previous), revokedAt: null }, data: { revokedAt: new Date() },
    })
    const token = secret()
    const expiresAt = new Date(Date.now() + lifetime * 1000)
    await tx.session.create({ data: { userId: user.id, tokenHash: hash(token), expiresAt } })
    return { token, session: { user: profile(user.id, staff), expiresAt } }
  })
}

export async function currentSession(db: Database, token: string) {
  const row = await db.session.findUnique({
    where: { tokenHash: hash(token) },
    select: {
      expiresAt: true, revokedAt: true,
      user: { select: { id: true, staff: { select: staffFields } } },
    },
  })
  if (!row || row.revokedAt || row.expiresAt.getTime() <= Date.now()) return null
  if (!row.user.staff.active || !corporateEmail(row.user.staff.email)) {
    await revokeSession(db, token)
    return null
  }
  // Mantener el correo fuera de la representación pública de /auth/me.
  return {
    email: row.user.staff.email.toLowerCase(),
    session: { user: profile(row.user.id, row.user.staff), expiresAt: row.expiresAt },
  }
}

export async function revokeSession(db: Database, token: string) {
  await db.session.updateMany({
    where: { tokenHash: hash(token), revokedAt: null }, data: { revokedAt: new Date() },
  })
}
