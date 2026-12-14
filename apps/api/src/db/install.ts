import { writeFileSync } from 'node:fs'
import postgres from 'postgres'
import { installationSQL, isScbTarget, outputFile } from './installation.js'

async function run() {
  const sql = installationSQL()
  if (process.argv[2] === 'export') {
    writeFileSync(outputFile, sql, 'utf8')
    console.log('SQL de instalación en dist/scb-install.sql')
    return
  }
  const url = process.env.SCB_MIGRATION_URL
  if (process.argv[2] !== 'apply' || !url || !isScbTarget(url)) {
    throw new Error('Destino no autorizado')
  }
  const client = postgres(url, {
    max: 1, ssl: { rejectUnauthorized: true }, connect_timeout: 10, prepare: false,
    onnotice: () => {},
  })
  try {
    await client.unsafe(sql).simple()
    const rows = await client`select kind, count(*)::int as total from scb.catalogs group by kind order by kind`
    console.table([...rows])
  } finally {
    await client.end({ timeout: 3 })
  }
}

run().catch(error => {
  // Evitar trazas que incluyan la cadena de conexión o consultas con datos.
  const code = String(error?.code ?? '')
  console.error('No se completó la instalación del SCB.', /^[A-Z0-9_]{3,40}$/.test(code) ? code : 'Revisar el destino y las versiones.')
  process.exitCode = 1
})
