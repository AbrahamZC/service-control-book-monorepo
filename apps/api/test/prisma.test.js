import assert from 'node:assert/strict'
import test from 'node:test'
import { migrationUrl, parseCommand } from '../db/target.js'
import { Duplex } from 'node:stream'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { createDatabase } from '../dist/db/client.js'
import { seedDemo } from '../prisma/seed-demo.js'

// PostgreSQL en memoria intercambia los mismos mensajes binarios de pg sin abrir sockets.
class PgMemoryStream extends Duplex {
  constructor(db) {
    super()
    this.db = db
  }
  setNoDelay() {}
  setKeepAlive() {}
  connect() { queueMicrotask(() => this.emit('connect')) }
  ref() {}
  unref() {}
  _read() {}
  _write(data, _, done) {
    this.db.runExclusive(() => this.db.execProtocolRawStream(data, {
      syncToFs: false,
      onRawData: bytes => {
        const reply = Buffer.from(bytes)
        setImmediate(() => this.push(reply))
      },
    })).then(() => done(), done)
  }
  _final(done) { this.push(null); done() }
}

async function install(db) {
  await db.exec('create schema scb_demo; set search_path = scb_demo;')
  const directory = new URL('../db/migrations/', import.meta.url)
  for (const name of readdirSync(directory, { withFileTypes: true }).filter(f => f.isDirectory()).map(f => f.name).sort()) {
    await db.exec(readFileSync(new URL(name + '/migration.sql', directory), 'utf8'))
  }
}


test('CA-27 y CA-29 · Prisma repite la demo y agrega Staff sin modificar servicios ni cuentas', async t => {
  const db = await PGlite.create()
  t.after(() => db.close())
  await db.exec('create schema scb; create table scb.services (id int); insert into scb.services values (17)')
  await install(db)
  await db.exec('set search_path = public')
  const client = createDatabase({
    max: 1, user: 'postgres', database: 'postgres', ssl: false,
    stream: () => new PgMemoryStream(db), connectionTimeoutMillis: 3000,
  }, 'scb_demo')
  try {
    assert.equal(await client.catalog.count(), 55)
    assert.equal(await client.service.count(), 0)
    const expected = { catalogos: 55, servicios: 10, personas: 4, asignaciones: 54, ocupaciones: 216 }
    assert.deepEqual(await seedDemo(client), expected)
    assert.deepEqual(await seedDemo(client), expected)
    const service = await client.service.findUniqueOrThrow({
      where: { businessId: 'SCBDEMO01' },
      include: { type: true, milestones: true, assignments: { include: { occupations: true } } },
    })
    assert.equal(service.type.label, 'Proyectos')
    assert.equal(service.milestones.length, 5)
    assert.equal(service.budgetMxn.toNumber(), 1000)
    const [member] = service.assignments
    const cost = mode => member.occupations.filter(row => row.mode === mode)
      .reduce((sum, row) => sum + (Number(row.code) || 0) * member.hourlyRateMxn.toNumber(), 0)
    assert.equal(cost('PLAN'), 136)
    assert.equal(cost('REAL'), 102)
    const draft = await client.service.create({ data: { name: 'Borrador', serviceType: 'PRY' } })
    assert.equal(draft.serviceKind, 'service')
    const staff = ['Uno', 'Dos'].map(name => ({
      firstNames: name, lastNames: 'Ejemplo', email: name.toLowerCase() + '@example.invalid',
    }))
    const result = { nuevos: 2, activosDePrueba: 2, inactivos: 0, personas: 6 }
    assert.deepEqual(await seedDemo(client, { staff, staffOnly: true }), result)
    const first = await client.staff.findFirstOrThrow({ where: { email: staff[0].email } })
    await client.staff.update({ where: { id: first.id }, data: { firstNames: 'Editado', email: first.email.toUpperCase() } })
    assert.deepEqual(await seedDemo(client, { staff, staffOnly: true }), { ...result, nuevos: 0 })
    assert.equal(await client.service.count(), 11)
    assert.equal(await client.teamAssignment.count(), 54)
    assert.equal(await client.serviceParticipant.count(), 37)
    await client.staff.update({ where: { id: first.id }, data: { active: false } })
    assert.deepEqual(await seedDemo(client, { staff }), {
      ...expected, ...result, nuevos: 0, activosDePrueba: 1, inactivos: 1,
    })
    assert.equal((await client.staff.findUniqueOrThrow({ where: { id: first.id } })).firstNames, 'Editado')
    assert.equal(await client.user.count(), 0)
    assert.equal(await client.session.count(), 0)
  } finally {
    await client.$disconnect()
  }
  assert.deepEqual((await db.query('select * from scb.services')).rows, [{ id: 17 }])
  assert.equal((await db.query("select rolname from pg_roles where rolname = 'scb_api'")).rows.length, 0)
  assert.equal((await db.query(`select count(*)::int as n from pg_class
    where relnamespace='scb_demo'::regnamespace and relkind='r' and relrowsecurity`)).rows[0].n, 13)
})

test('CA-28 · solo el esquema demo admite ejemplos y el reinicio exige confirmación local', () => {
  const address = 'postgresql://postgres.ejpbgsxeyaffcdijrtkz:clave%40prueba@aws-0-us-east-2.pooler.supabase.com:5432/postgres'
  const env = { SCB_MIGRATION_URL: address, SCB_SCHEMA: 'scb' }
  const url = new URL(migrationUrl(env, parseCommand(['up'])))
  assert.equal(url.searchParams.get('schema'), 'scb_demo')
  assert.equal(url.searchParams.get('sslmode'), 'require')
  assert.equal(url.searchParams.get('sslaccept'), 'strict')
  assert.equal(url.password, 'clave%40prueba')
  assert.equal(parseCommand(['migrate', '--scb']).schema, 'scb')
  assert.equal(parseCommand(['staff']).schema, 'scb_demo')
  assert.throws(() => parseCommand(['staff', '--scb']))
  assert.throws(() => migrationUrl({ DATABASE_URL: address }), /SCB_MIGRATION_URL/)
  for (const invalid of [address.replace('5432', '6543'), address + '?schema=public', address.replace('%40', '%ZZ')]) {
    assert.throws(() => migrationUrl({ SCB_MIGRATION_URL: invalid }), err => !err.message.includes('clave'))
  }
  for (const args of [['seed', '--scb'], ['up', '--scb'], ['reset'], ['reset', '--scb'],
    ['reset', '--confirm-local', '--scb'], ['studio', '--url']]) {
    assert.throws(() => parseCommand(args))
  }
  assert.deepEqual(parseCommand(['reset', '--confirm-local']), { command: 'reset' })
  assert.equal(parseCommand(['studio', '--local']).command, 'studio-local')
})
