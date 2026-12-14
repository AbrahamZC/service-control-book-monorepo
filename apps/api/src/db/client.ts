import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'
import type { PoolConfig } from 'pg'

export function createDatabase(config: PoolConfig, schema = 'scb') {
  if (schema !== 'scb' && schema !== 'scb_demo') throw new Error('Esquema de SCB inválido')
  return new PrismaClient({ adapter: new PrismaPg(config, { schema }) })
}

export function connectionOptions(raw: string): PoolConfig {
  const url = new URL(raw)
  if (!/^postgres(ql)?:$/.test(url.protocol) || !url.hostname || raw !== raw.trim() || url.hash) {
    throw new Error('URL de PostgreSQL inválida')
  }
  // No permitir que los parámetros de la URI reemplacen la comprobación TLS.
  return {
    host: url.hostname, port: Number(url.port || 5432),
    database: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username), password: decodeURIComponent(url.password),
    ssl: { rejectUnauthorized: true }, max: 3,
    connectionTimeoutMillis: 5000, idleTimeoutMillis: 20000,
  }
}
