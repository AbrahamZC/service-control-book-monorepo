import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const project = 'ejpbgsxeyaffcdijrtkz'

export function isScbTarget(raw) {
  if (!raw || raw !== raw.trim() || !URL.canParse(raw)) return false
  const url = new URL(raw)
  const direct = url.hostname === `db.${project}.supabase.co`
  const pooler = /^[a-z0-9-]+\.pooler\.supabase\.com$/.test(url.hostname)
    && /^[a-zA-Z0-9_-]+$/.test(url.username.split('.')[0]) && url.username.split('.').length === 2
    && url.username.endsWith('.' + project)
  return /^postgres(ql)?:$/.test(url.protocol) && (direct || pooler)
    && !!url.username && (!url.port || url.port === '5432') && url.pathname === '/postgres'
    && !url.search && !url.hash
}

// La API y las herramientas de migración nunca toman prestada la URL de la otra.
export function migrationUrl(env, { schema = 'scb_demo', studio = false } = {}) {
  if (schema !== 'scb' && schema !== 'scb_demo') throw new Error('Esquema de destino inválido.')
  const raw = env.SCB_MIGRATION_URL
  if (!raw) throw new Error('Falta SCB_MIGRATION_URL en apps/api/.env. Usa la URI de Session pooler de SCB.')
  if (!isScbTarget(raw)) throw new Error('Usa el proyecto SCB, puerto 5432 y base postgres, sin parámetros.')
  const url = new URL(raw)
  if (!url.password) throw new Error('Falta la contraseña de la conexión de migración.')
  try {
    decodeURIComponent(url.password)
  } catch {
    throw new Error('Revisa la codificación de la contraseña de PostgreSQL.')
  }
  url.searchParams.set('schema', schema)
  if (env.NODE_EXTRA_CA_CERTS && !existsSync(env.NODE_EXTRA_CA_CERTS)) throw new Error('No se encontró el certificado de Supabase.')
  if (studio) {
    url.searchParams.set('sslmode', 'verify-full')
  } else {
    url.searchParams.set('sslmode', 'require')
    url.searchParams.set('sslaccept', 'strict')
    if (env.NODE_EXTRA_CA_CERTS) url.searchParams.set('sslcert', resolve(env.NODE_EXTRA_CA_CERTS))
  }
  return url.href
}

export function parseCommand([command, option, ...rest]) {
  if (command === 'reset') {
    if (option !== '--confirm-local' || rest.length) {
      throw new Error('Solo se reconstruye PGlite local. Para confirmarlo usa npm run db:reset -- --confirm-local')
    }
    return { command }
  }
  if (command === 'studio' && option === '--local' && !rest.length) return { command: 'studio-local' }
  if (['migrate', 'status'].includes(command) && option === '--scb' && !rest.length) {
    return { command, schema: 'scb' }
  }
  if (!['up', 'migrate', 'seed', 'staff', 'studio', 'status'].includes(command) || option !== undefined || rest.length) {
    throw new Error('Comando de base de datos inválido. La carga de ejemplos solo admite scb_demo.')
  }
  return { command, schema: 'scb_demo' }
}
