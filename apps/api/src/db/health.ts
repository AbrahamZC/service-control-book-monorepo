import { connectionOptions, createDatabase } from './client.js'

const knownCodes = new Set([
  'P1000', 'P1001', 'P1002', 'P1011', 'P2010', 'P2024',
  '28P01', '28000', 'XX000', '3D000', '53300', '57P03', '57014',
  'ENOTFOUND', 'EAI_AGAIN', 'ENETUNREACH', 'ECONNREFUSED', 'ECONNRESET',
  'ETIMEDOUT', 'CONNECT_TIMEOUT', 'ERR_INVALID_URL', 'CERT_HAS_EXPIRED',
  'SELF_SIGNED_CERT_IN_CHAIN', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'ERR_TLS_CERT_ALTNAME_INVALID',
])

export function databaseProbe(url: string | undefined) {
  let sql: ReturnType<typeof createDatabase> | undefined
  let pending: Promise<boolean> | undefined

  function client() {
    if (!url) throw new Error('DATABASE_URL_MISSING')
    sql ??= createDatabase({ ...connectionOptions(url), connectionTimeoutMillis: 3000, statement_timeout: 2500 }, process.env.SCB_SCHEMA)
    return sql
  }

  async function query() {
    if (!url) {
      console.error('[health/db] DATABASE_URL_MISSING')
      return false
    }
    if (url !== url.trim() || !/^postgres(ql)?:\/\//i.test(url)) {
      console.error('[health/db] INVALID_DATABASE_URL')
      return false
    }
    const [row] = await client().$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`
    return row?.ok === 1
  }

  return {
    client,
    check() {
      pending ??= query().catch((error: unknown) => {
        const code = error instanceof Error && 'code' in error ? error.code : undefined
        const reason = error instanceof URIError ? 'INVALID_ENCODING'
          : typeof code === 'string' && knownCodes.has(code) ? code : 'UNKNOWN'
        console.error('[health/db]', reason)
        return false
      }).finally(() => { pending = undefined })
      return pending
    },
    async close() { await sql?.$disconnect() },
  }
}
