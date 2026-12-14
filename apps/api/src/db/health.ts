import postgres from 'postgres'

export function databaseProbe(url: string | undefined) {
  let sql: ReturnType<typeof postgres> | undefined
  let pending: Promise<boolean> | undefined

  async function query() {
    if (!url) return false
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
      pending ??= query().catch(() => false).finally(() => { pending = undefined })
      return pending
    },
    async close() { await sql?.end({ timeout: 1 }) },
  }
}
