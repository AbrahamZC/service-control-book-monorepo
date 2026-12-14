import { Readable } from 'node:stream'
import { PGlite } from '@electric-sql/pglite'
import { createApp } from '../dist/app.js'
import { startSession } from '../dist/modules/auth/sessions.js'
import { createDatabase } from '../dist/db/client.js'
import { seedDemo } from '../prisma/seed-demo.js'
import { install, PgMemoryStream } from './pg-memory.js'

// El navegador y las pruebas HTTP usan el mismo listener y las migraciones, sin un puerto ni credenciales externas.
export async function createHarness(serviceCreated) {
  const pg = await PGlite.create()
  await install(pg)
  await pg.exec('set search_path = public')
  const db = createDatabase({
    max: 1, user: 'postgres', database: 'postgres', ssl: false, stream: () => new PgMemoryStream(pg),
  }, 'scb_demo')
  await seedDemo(db)
  const origin = 'https://scb.test'
  const server = createApp(async () => true, origin, {
    database: () => db, serviceCreated, schema: 'scb_demo', clientId: 'tests.apps.googleusercontent.com',
  })

  async function user(name) {
    const email = name.toLowerCase() + '@grupoasesores.com.mx'
    const person = await db.staff.create({ data: { firstNames: name, lastNames: 'Prueba', email } })
    const { token } = await startSession(db, { sub: name, email })
    function request(url, method = 'GET', input, headers = {}) {
      const body = typeof input === 'string' ? input : JSON.stringify(input)
      const req = Readable.from(body ? [Buffer.from(body)] : [])
      req.url = url
      req.method = method
      req.headers = { origin, cookie: '__Host-scb_session=' + token, 'content-type': 'application/json', ...headers }
      return new Promise(resolve => {
        server.emit('request', req, {
          setHeader() {},
          end(data) { resolve({ status: this.statusCode, body: data && JSON.parse(data) }) },
        })
      })
    }
    return { id: person.id, request }
  }

  return { db, user, async close() { await db.$disconnect(); await pg.close() } }
}
