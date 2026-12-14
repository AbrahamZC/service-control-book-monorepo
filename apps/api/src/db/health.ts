import postgres from 'postgres'

const knownCodes = new Set([
  '28P01', '28000', 'XX000', '3D000', '53300', '57P03', '57014',
  'ENOTFOUND', 'EAI_AGAIN', 'ENETUNREACH', 'ECONNREFUSED', 'ECONNRESET',
  'ETIMEDOUT', 'CONNECT_TIMEOUT', 'ERR_INVALID_URL', 'CERT_HAS_EXPIRED',
  'SELF_SIGNED_CERT_IN_CHAIN', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'ERR_TLS_CERT_ALTNAME_INVALID',
])

export function databaseProbe(url: string | undefined) {
  let sql: ReturnType<typeof postgres> | undefined
  let pending: Promise<boolean> | undefined

  async function query() {
    if (!url) {
      console.error('[health/db] DATABASE_URL_MISSING')
      return false
    }
    if (url !== url.trim() || !/^postgres(ql)?:\/\//i.test(url)) {
      console.error('[health/db] INVALID_DATABASE_URL')
      return false
    }
    sql ??= postgres(url, {
      ssl: { rejectUnauthorized: true },
      max: 1,
      connect_timeout: 3,
      idle_timeout: 20,
      connection: { statement_timeout: 2500 },
    })
    const [row] = await sql`SELECT 1 AS ok`
    return row?.ok === 1
  }

  return {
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
    async close() { await sql?.end({ timeout: 1 }) },
  }
}
