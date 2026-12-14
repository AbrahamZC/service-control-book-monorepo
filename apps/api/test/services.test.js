import test from 'node:test'
import assert from 'node:assert/strict'
import { createHarness } from './services-harness.js'

test('Servicios con sesión real, migraciones, Prisma y PostgreSQL en memoria', async t => {
  const harness = await createHarness()
  t.after(harness.close)
  const { db } = harness
  const owner = await harness.user('Titular')
  const lead = await harness.user('Lider')
  const member = await harness.user('Equipo')
  const reader = await harness.user('Lector')
  const collection = '/api/services'
  const { request } = owner
  const list = async query => (await request(collection + '?' + query)).body
  let path
  await t.test('CA-33 a CA-39 · muestras, catálogos sin correos, permisos y paginación', async () => {
    const lookups = (await request('/api/lookups')).body
    assert.equal(lookups.staff.length, 8)
    assert.deepEqual(Object.keys(lookups.staff[0]).sort(), ['label', 'value'])
    assert.equal(lookups.events.length, 15)
    assert.equal(lookups.occupations.length, 29)
    assert.equal(lookups.holidays.length, 2)
    const page = await list('page=2')
    assert.equal(page.total, 10)
    assert.equal(page.items.length, 5)
    assert.ok(page.items.every(item => !item.canManage))
    assert.equal((await list('staff=' + owner.id)).total, 0)
    assert.equal((await request(collection + '?page=0')).status, 400)
    assert.equal((await request(collection + '?from=2026-07-35')).status, 400)
    assert.equal((await request(collection + '?from=2026-09-30&to=2026-08-10')).status, 400)
    const example = await db.service.findFirstOrThrow({ where: { businessId: 'SCBDEMO01' } })
    assert.equal(example.createdBy, null)
    const detail = (await request(collection + '/' + example.id)).body
    assert.deepEqual(detail.totals, { Plan: '136.00', Real: '102.00' })
    assert.equal(detail.log[7].code, 'DEV')
    assert.equal(detail.log[8].code, 'SOL')
    assert.equal(detail.budget, '1000.00')
    assert.equal((await request(collection + '/' + example.id, 'DELETE')).status, 403)
  })

  await t.test('CA-04, CA-38 a CA-40 · alta mínima, identidad de sesión y fechas de creación', async () => {
    for (const input of [{}, { name: ' ', type: 'PRY' }, { name: 'Prueba', type: 'XXX' }]) {
      assert.equal((await request(collection, 'POST', input)).status, 422)
    }
    const input = { name: 'Alta', type: 'BOL', createdBy: reader.id }
    assert.equal((await request(collection, 'POST', input, { origin: 'https://other.test' })).status, 403)
    assert.equal((await request(collection, 'POST', input, { cookie: '' })).status, 401)
    const result = await request(collection, 'POST', input)
    assert.equal(result.status, 201)
    path = collection + '/' + result.body.id
    assert.equal((await list('staff=' + owner.id)).total, 1)
    assert.equal((await list('staff=' + reader.id)).total, 0)
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City' }).format(new Date())
    assert.equal((await list('staff=' + owner.id + '&from=' + today + '&to=' + today)).total, 1)
    assert.equal((await list('staff=' + owner.id + '&from=2020-01-01&to=2020-12-31')).total, 0)
    const service = (await reader.request(path)).body
    assert.equal(service.canManage, false)
    assert.equal(service.milestones.length, 5)
    assert.equal(service.log.length, 15)
    service.participants.push({ staff: reader.id, role: 'AUT', date: today })
    assert.equal((await reader.request(path, 'PUT', service)).status, 403)
  })

  await t.test('CA-05, CA-07 y CA-19 · guardar, recalcular, mantener tarifas y rechazar datos inválidos', async () => {
    const service = (await request(path)).body
    const team = [{ staff: member.id, profile: 'DAN', rate: 5000,
      days: { Plan: { '2026-07-01': '8', '2026-07-02': 'VAC' }, Real: { '2026-07-01': '6' } } }]
    const participants = ['AUT', 'LIT'].map(role => ({ staff: lead.id, role, date: '2026-07-01' }))
    const patch = { ...service, team, participants, businessId: 'T01', budget: '1000.20', effort: '9999' }
    patch.milestones[0].start = '2026-05-01'
    patch.milestones[1].start = '2026-07-01'
    patch.milestones[1].end = '2026-10-31'
    patch.log[0] = { code: 'AUT', date: '2026-07-03', email: 'https://example.org/a', video: 'https://example.org/b' }
    assert.equal((await request(path, 'PUT', patch)).status, 200)
    const saved = (await member.request(path)).body
    assert.equal(saved.canManage, true)
    assert.equal(saved.budget, '1000.20')
    assert.equal(saved.team[0].rate, 17)
    assert.deepEqual(saved.log, patch.log)
    assert.deepEqual(saved.totals, { Plan: '136.00', Real: '102.00' })
    const filter = 'staff=' + reader.id + '&staff=' + member.id
    assert.equal((await list(filter + '&from=2026-10-31')).total, 1)
    assert.equal((await list(filter + '&to=2026-05-01')).total, 1)
    assert.equal((await list('staff=' + lead.id)).items[0].canManage, true)
    assert.equal((await list(filter + '&from=2026-05-01&to=2026-05-01')).total, 1)
    assert.equal((await list(filter + '&from=2026-07-01&to=2026-07-31')).total, 0)
    assert.equal((await list(filter + '&from=2026-10-31&to=2026-10-31')).total, 1)
    for (const invalid of [
      { status: 'http://example.org' }, { folder: 'javascript:test' }, { effort: '10000' }, { budget: '9.001' },
      { annex: 'A-1' }, { businessId: 'X'.repeat(101) }, { team: [...team, ...team] },
      { participants: [...participants, ...participants] }, { participants: [{ ...participants[0], date: '2026-02-30' }] },
      { milestones: [{ name: 'SIT', start: '2026-08-01', end: '2026-07-01' }] },
      { team: [{ ...team[0], days: { Plan: { '2026-07-01': '25' }, Real: {} } }] },
      { log: [{ code: 'AUT', video: 'file:///test' }] },
    ]) assert.equal((await request(path, 'PUT', { ...patch, name: 'Inválido', ...invalid })).status, 422)
    assert.deepEqual((await request(path)).body, saved)
    await db.profile.update({ where: { code: 'DAN' }, data: { hourlyRateMxn: 20 } })
    patch.team[0].days.Real = { '2026-01-01': '1', '2026-10-31': '24' }
    assert.equal((await lead.request(path, 'PUT', patch)).status, 200)
    assert.equal((await member.request(path, 'PUT', patch)).status, 200)
    assert.deepEqual((await request(path)).body.totals, { Plan: '136.00', Real: '425.00' })
    assert.equal((await request(path, 'PUT', { ...patch, team: [] })).status, 200)
    assert.equal((await member.request(path, 'PUT', patch)).status, 403)
    assert.equal((await request(path, 'PUT', patch)).status, 200)
    assert.equal((await request(path)).body.team[0].rate, 20)
    assert.deepEqual((await request(path)).body.totals, { Plan: '160.00', Real: '500.00' })
    assert.equal((await request(path, 'PUT', { ...patch, businessId: 'SCBDEMO01' })).status, 409)
  })

  await t.test('CA-06 y CA-39 · baja lógica con relaciones, ID reservado y sesión revocada', async () => {
    assert.equal((await reader.request(path, 'DELETE')).status, 403)
    assert.equal((await lead.request(path, 'DELETE')).status, 204)
    assert.equal((await request(path)).status, 404)
    assert.equal((await request(path, 'DELETE')).status, 404)
    assert.equal((await list('staff=' + owner.id)).total, 0)
    const previous = await db.service.findUniqueOrThrow({ where: { businessId: 'T01' }, include: { assignments: true } })
    assert.ok(previous.deletedAt)
    assert.equal(previous.assignments.length, 1)
    assert.equal((await request(collection, 'POST', { name: 'Otro', type: 'PRY', businessId: 'T01' })).status, 409)
    await request('/api/auth/logout', 'POST')
    assert.equal((await request(collection)).status, 401)
  })
})
