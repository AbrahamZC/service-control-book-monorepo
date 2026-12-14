import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, afterEach, before, beforeEach, describe, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { installationSQL } from '../dist/db/installation.js'
import { isScbTarget } from '../db/target.js'

const install = installationSQL()
const demo = readFileSync(new URL('../db/seeds/demo.sql', import.meta.url), 'utf8')

test('el instalador solo admite el proyecto SCB por conexión directa o de sesión', () => {
  const ref = 'ejpbgsxeyaffcdijrtkz'
  const direct = `postgres://admin@db.${ref}.supabase.co:5432/postgres`
  const pooler = `postgresql://admin.${ref}@aws-0-us-east-2.pooler.supabase.com:5432/postgres`
  assert.ok(isScbTarget(direct))
  assert.ok(isScbTarget(pooler))
  for (const invalid of [
    '', 'inválida', direct.replace(ref, 'otro'), pooler.replace(ref, 'otro'),
    pooler.replace('5432', '6543'), direct + '?sslmode=disable', direct.replace('.co:', '.co.invalid:'),
  ]) assert.equal(isScbTarget(invalid), false)
})

test('CA-24 · un fallo en la segunda migración revierte todo y permite reintentar', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  const failure = install.replace('create table services (', "raise exception 'fallo simulado'; $&")
  await assert.rejects(db.exec(failure), /fallo simulado/)
  await db.exec('rollback')
  const result = await db.query("select to_regnamespace('scb') as schema")
  assert.equal(result.rows[0].schema, null)
  await db.exec(install)
  await db.exec(install)
  const versions = await db.query('select version from scb.schema_migrations order by version')
  assert.deepEqual(versions.rows.map(row => row.version), [
    'migrations/001_identity_and_catalogs.sql', 'migrations/002_services.sql',
    'migrations/003_access.sql', 'migrations/005_service_creator.sql', 'migrations/006_log_instant.sql', 'seeds/catalogs.sql',
  ])
  await assert.rejects(db.exec(demo), /demostración deshabilitada/)
  await db.exec('rollback')
  for (const table of ['partners', 'staff', 'profiles', 'holidays', 'services', 'users', 'sessions']) {
    assert.equal((await db.query(`select * from scb.${table}`)).rows.length, 0, table)
  }
  await db.exec("update scb.schema_migrations set checksum = 'alterada' where version = 'seeds/catalogs.sql'")
  await assert.rejects(db.exec(install), /Ha cambiado una versión/)
  await db.exec('rollback')
})

describe('PostgreSQL de prueba del SCB', () => {
  const db = new PGlite()
  const query = async (sql, params) => (await db.query(sql, params)).rows
  async function reject(sql, code, params) {
    await db.exec('savepoint intento')
    await assert.rejects(query(sql, params), { code })
    await db.exec('rollback to intento; release savepoint intento')
  }

  before(async () => {
    await db.exec('create role anon; create role authenticated; create role service_role')
    await db.exec(install)
    await db.exec("set search_path = scb, pg_catalog, pg_temp; set scb.demo = 'local'")
    await db.exec(demo)
    await db.exec(install)
    await db.exec(demo)
  })
  beforeEach(() => db.exec('begin'))
  afterEach(() => db.exec('rollback'))
  after(() => db.close())

  test('CA-26 · opciones tipadas y orden de eventos conforme al catálogo', async () => {
    const catalogs = await query(`
      select kind, string_agg(code, ' ' order by position) as codes from scb.catalogs group by kind
    `)
    assert.deepEqual(Object.fromEntries(catalogs.map(row => [row.kind, row.codes])), {
      service: 'PRY STA BOL CAP',
      participation: 'AUT PMI LIF LIT',
      employee: 'INT PRO FRE',
      event: 'AUT KIF PLT CDT DTO DTA DTC DEV SOL QAS PLC PRO TS1 TS2 TS3',
      occupation: '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 INC COM VAC AUS FES',
    })
  })

  test('CA-17 · diez servicios sin duplicados, dos festivos y ninguna cuenta de acceso', async () => {
    const expected = {
      catalogs: 55, partners: 4, profiles: 7, staff: 4, holidays: 2, users: 0, sessions: 0,
      services: 10, service_participants: 37, service_milestones: 50, team_assignments: 54,
      occupations: 216, service_log: 60,
    }
    for (const [table, count] of Object.entries(expected)) {
      const [row] = await query(`select count(*)::int as n from scb.${table}`)
      assert.equal(row.n, count, table)
    }
    assert.equal((await query("select * from scb.holidays where holiday_date = '2026-07-04'")).length, 2)
    assert.equal((await query('select * from scb.service_log where evidence_url_2 is null')).length, 9)
    for (const table of ['team_assignments', 'service_participants']) {
      const rows = await query(`select 1 from scb.${table} a join scb.services s on s.id = a.service_id
        join scb.staff st on st.id = a.staff_id
        where s.business_id = 'SCBDEMO02' and st.email = 'ana@example.invalid'`)
      assert.equal(rows.length, 2, table)
    }
  })

  test('CA-22 · solo el backend recibe acceso limitado y la tarifa queda protegida', async () => {
    const [rls] = await query(`select count(*)::int as tables, bool_and(relrowsecurity) as enabled
      from pg_class where relnamespace = 'scb'::regnamespace and relkind = 'r'`)
    assert.deepEqual(rls, { tables: 14, enabled: true })
    const [role] = await query("select rolcanlogin from pg_roles where rolname = 'scb_api'")
    assert.equal(role.rolcanlogin, false)
    try {
      for (const name of ['anon', 'authenticated', 'service_role']) {
        await db.exec('set role ' + name)
        await reject('select * from scb.staff', '42501')
        await db.exec('reset role')
      }
      await db.exec('set role scb_api')
      assert.equal((await query('select email, active from scb.staff')).length, 4)
      await reject('select phone, birth_date from scb.staff', '42501')
      await reject('select * from scb.schema_migrations', '42501')
      await reject('delete from scb.services where false', '42501')
      await reject('update scb.team_assignments set hourly_rate_mxn = 1 where false', '42501')
    } finally {
      await db.exec('reset role')
    }
  })

  test('CA-22 y CA-26 · Staff obligatorio, vínculo único y sesiones con huella y vigencia', async () => {
    const [ana, bruno] = await query('select id from scb.staff order by first_names')
    const insert = 'insert into scb.users (staff_id, google_sub) values ($1, $2) returning id'
    await reject(insert, '23502', [null, 'sin-staff'])
    await reject(insert, '23503', ['00000000-0000-0000-0000-000000000000', 'desconocido'])
    const [user] = await query(insert, [ana.id, 'cuenta-1'])
    await reject(insert, '23505', [ana.id, 'cuenta-2'])
    await reject(insert, '23505', [bruno.id, 'cuenta-1'])
    await reject("update scb.staff set email = 'ANA@example.invalid' where id = $1", '23505', [bruno.id])
    const session = `insert into scb.sessions (user_id, token_hash, expires_at)
      values ($1, decode(repeat('ab', $2), 'hex'), now() + $3::interval)`
    await reject(session, '23514', [user.id, 32, '-1 day'])
    await reject(session, '23514', [user.id, 1, '1 day'])
    await query(session, [user.id, 32, '1 day'])
    await reject(session, '23505', [user.id, 32, '1 day'])
    await reject("update scb.sessions set revoked_at = created_at - interval '1 minute'", '23514')
    await query('update scb.sessions set revoked_at = now()')
  })

  test('CA-25 · alta mínima, baja lógica, ID reservado y detalle conservado', async () => {
    const insert = 'insert into scb.services (name, service_type) values ($1, $2) returning business_id'
    await reject(insert, '23514', ['   ', 'PRY'])
    await reject(insert, '23502', ['Sin tipo', null])
    await reject(insert, '23503', ['Tipo ajeno', 'PMI'])
    await db.exec('set role scb_api')
    for (const name of ['Primer servicio', 'Segundo servicio']) {
      const [row] = await query(insert, [name, 'PRY'])
      assert.equal(row.business_id, null)
    }
    const [archived] = await query(`update scb.services set deleted_at = now()
      where business_id = 'SCBDEMO01' returning id`)
    await reject(`insert into scb.services(name, service_type, business_id)
      values ('Repetido', 'CAP', 'SCBDEMO01')`, '23505')
    assert.equal((await query('select id from scb.services where id = $1 and deleted_at is null', [archived.id])).length, 0)
    assert.equal((await query('select * from scb.service_log where service_id = $1', [archived.id])).length, 1)
  })

  test('CA-23 · fechas, importes y referencias de las cuatro secciones', async () => {
    const [s] = await query("select id from scb.services where business_id = 'SCBDEMO01'")
    await reject('update scb.services set planned_hours = 10000 where id = $1', '23514', [s.id])
    await reject('update scb.services set budget_mxn = -0.01 where id = $1', '23514', [s.id])
    await reject("update scb.services set annex = 'a-b' where id = $1", '23514', [s.id])
    await reject('update scb.service_milestones set ends_on = starts_on - 1 where service_id = $1', '23514', [s.id])
    const participant = `insert into scb.service_participants(service_id, staff_id, role_code, assigned_on)
      select $1, id, $2, $3 from scb.staff limit 1`
    await reject(participant, '23502', [s.id, 'LIT', null])
    await reject(participant, '23503', [s.id, 'DEV', '2026-07-01'])
    const log = 'insert into scb.service_log(service_id, event_code) values ($1, $2)'
    await reject(log, '23505', [s.id, 'AUT'])
    await reject(log, '23503', [s.id, 'LIT'])
    await query(log, [s.id, 'PRO'])
  })

  test('CA-07 y CA-23 · una celda por día y modalidad, de 1 a 24 horas o un código especial', async () => {
    const [a] = await query('select id from scb.team_assignments limit 1')
    const cell = `insert into scb.occupations (assignment_id, work_date, mode, code)
      values ($1, '2027-01-01', $2, $3)`
    for (const code of ['0', '25', '1.5', 'AUT']) await reject(cell, '23503', [a.id, 'PLAN', code])
    await reject(cell, '23514', [a.id, 'OTRO', '1'])
    await query(cell, [a.id, 'PLAN', '1'])
    await query(cell, [a.id, 'REAL', '24'])
    await reject(cell, '23505', [a.id, 'PLAN', 'VAC'])
    await query(`update scb.occupations set code = 'VAC'
      where assignment_id = $1 and work_date = '2027-01-01' and mode = 'PLAN'`, [a.id])
  })

  test('CA-25 · una nueva tarifa mantiene los costos pactados y el presupuesto independiente', async () => {
    // Cálculo de referencia de RN-12. La implementación del servidor corresponde a API-03.
    const totals = `select o.mode, s.budget_mxn::int as budget,
        sum(case when o.code ~ '^[0-9]+$' then o.code::int else 0 end * a.hourly_rate_mxn)::int as cost
      from scb.services s join scb.team_assignments a on a.service_id = s.id
      join scb.occupations o on o.assignment_id = a.id
      where s.business_id = 'SCBDEMO01' group by o.mode, s.budget_mxn order by o.mode`
    const expected = [{ mode: 'PLAN', budget: 1000, cost: 136 }, { mode: 'REAL', budget: 1000, cost: 102 }]
    assert.deepEqual(await query(totals), expected)
    await db.exec("update scb.profiles set hourly_rate_mxn = 20 where code = 'DAN'")
    assert.deepEqual(await query(totals), expected)
  })
})
