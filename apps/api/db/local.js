import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { readDemoStaff } from './staff-demo.js'

// Sin argumentos de conexión. El reinicio solo puede afectar al directorio local de pruebas.
const directory = fileURLToPath(new URL('../.local/scb-demo', import.meta.url))

async function openLocal() {
  mkdirSync(directory, { recursive: true })
  return PGlite.create(directory)
}

export async function localDemo(reset = false) {
  const { installationSQL } = await import('../dist/db/installation.js')
  const db = await openLocal()
  try {
    if (reset) {
      await db.exec('drop schema if exists scb cascade; drop role if exists scb_api;')
    }
    await db.exec(installationSQL())
    await db.exec("set search_path = scb, pg_catalog, pg_temp; set scb.demo = 'local'")
    await db.exec(readFileSync(new URL('seeds/demo.sql', import.meta.url), 'utf8'))
    const staff = readDemoStaff()
    if (staff.length) {
      await db.transaction(async tx => {
        for (const person of staff) {
          await tx.query('insert into scb.staff (first_names, last_names, email) values ($1, $2, $3) on conflict do nothing',
            [person.firstNames, person.lastNames, person.email])
        }
      })
      const { rows } = await db.query('select active from scb.staff where lower(email) = any($1::text[])',
        [staff.map(person => person.email)])
      console.log('Staff de prueba activo:', rows.filter(row => row.active).length, 'de', staff.length)
    }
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
}

export async function localStudio(startStudio) {
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await openLocal()
  const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 0, maxConnections: 8 })
  try {
    await server.start()
    await startStudio(`postgresql://postgres@${server.getServerConn()}/postgres?schema=scb&sslmode=disable`)
  } finally {
    await server.stop()
    await db.close()
  }
}
