import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { installationSQL } from '../dist/db/installation.js'

// La demostración solo trabaja sobre esta base local, sin URI ni credenciales.
const directory = fileURLToPath(new URL('../.local/scb-demo', import.meta.url))
mkdirSync(directory, { recursive: true })
const db = new PGlite(directory)
try {
  await db.exec(installationSQL())
  await db.exec("set scb.demo = 'local'")
  await db.exec(readFileSync(new URL('seeds/demo.sql', import.meta.url), 'utf8'))
  const { rows } = await db.query(`
    select s.business_id as servicio, s.service_type as tipo,
           (select count(*)::int from scb.service_participants where service_id = s.id) as responsables,
           (select count(*)::int from scb.team_assignments where service_id = s.id) as asignaciones,
           (select count(*)::int from scb.service_log where service_id = s.id) as eventos
    from scb.services s where s.business_id like 'SCBDEMO%' order by s.business_id
  `)
  console.table(rows)
} finally {
  await db.close()
}
