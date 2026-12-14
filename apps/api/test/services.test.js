import test from 'node:test'
import assert from 'node:assert/strict'
import { serviceWebhook } from '../dist/integrations/n8n.js'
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
    assert.equal(detail.log[0].at, null)
    assert.match(detail.log[0].date, /^2026-/)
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
    patch.log[0] = { code: 'AUT', at: null, date: '2026-07-03', email: 'https://example.org/a', video: 'https://example.org/b' }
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

  await t.test('CA-45 y CA-46 · instantes y búsqueda por código sin cambiar permisos', async () => {
    const result = await reader.request(collection + '?code=t01&staff=' + reader.id + '&from=2030-01-01')
    assert.equal(result.body.total, 1)
    assert.deepEqual((await reader.request(collection + '/by-code?code=T01')).body, { id: path.split('/').pop(), reserved: false })
    assert.deepEqual((await reader.request(collection + '/by-code?code=FREE')).body, { id: null, reserved: false })
    assert.equal(result.body.items[0].canManage, false)
    assert.equal((await list('code=T0')).total, 0)
    assert.equal((await request(collection + '?code=%25')).status, 400)
    assert.equal((await request(collection + '?code=T01', 'GET', undefined, { cookie: '' })).status, 401)
    const service = (await request(path)).body
    const at = Date.parse('2026-12-14T21:49:00.123Z')
    service.log[1] = { code: 'KIF', date: '', at, email: 'https://example.org/k', video: '' }
    assert.equal((await request(path, 'PUT', service)).status, 200)
    assert.equal((await reader.request(path)).body.log[1].at, at)
    const start = Date.now()
    service.log[2].email = 'https://example.org/registro'
    assert.equal((await request(path, 'PUT', service)).status, 200)
    const loaded = (await request(path)).body
    const stamp = loaded.log[2].at
    assert.ok(stamp >= start && stamp <= Date.now())
    loaded.log[2].email = 'https://example.org/edicion'
    assert.equal((await request(path, 'PUT', loaded)).status, 200)
    assert.equal((await request(path)).body.log[2].at, stamp)
    for (const invalid of ['2026-12-14', 1.5, 9e15, -1]) {
      service.log[1].at = invalid
      assert.equal((await request(path, 'PUT', service)).status, 422)
    }
    service.log[1].at = at
    service.log[1].date = '2026-12-14'
    assert.equal((await request(path, 'PUT', service)).status, 422)
  })

  await t.test('CA-06 y CA-39 · baja lógica con relaciones, ID reservado y sesión revocada', async () => {
    assert.equal((await reader.request(path, 'DELETE')).status, 403)
    assert.equal((await lead.request(path, 'DELETE')).status, 204)
    assert.equal((await request(path)).status, 404)
    assert.equal((await list('code=T01')).total, 0)
    assert.deepEqual((await reader.request(collection + '/by-code?code=T01')).body, { id: null, reserved: true })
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

test('CA-08, CA-09 y CA-49 · el aviso usa la identidad del creador y se emite solo tras confirmar el alta', async t => {
  const requests = []
  const env = {
    N8N_WEBHOOK_URL: 'https://automation.example.invalid/webhook/service', N8N_WEBHOOK_TOKEN: 'token-local',
    CORS_ORIGIN: 'https://scb.test/',
  }
  const webhook = serviceWebhook(env, async (endpoint, options) => {
    requests.push({ endpoint, ...options })
    return new Response(null, { status: requests.length === 1 ? 503 : 204 })
  })
  const harness = await createHarness(webhook.notify)
  t.after(harness.close)
  const { request } = await harness.user('Autor')
  const path = '/api/services'
  assert.equal((await request(path, 'POST', { type: 'PRY' })).status, 422)
  assert.equal((await request(path, 'POST', { type: 'PRY', name: 'Otro', businessId: 'SCBDEMO01' })).status, 409)
  assert.equal((await request(path, 'POST', {}, { cookie: '' })).status, 401)
  assert.equal(requests.length, 0)
  const created = await request(path, 'POST', {
    name: '  Migración & soporte  ', type: 'PRY', businessId: ' SCB001 ',
    recipient: 'intruso@example.invalid', serviceUrl: 'https://example.invalid/',
    creatorName: 'Otro', serviceName: 'Ajeno', serviceType: 'STA', createdAt: '2000-01-01T00:00:00Z',
  })
  const id = created.body.id
  assert.equal(created.status, 201)
  assert.deepEqual(created.body, { id })
  const stored = await harness.db.service.findUniqueOrThrow({ where: { id } })
  assert.equal(stored.name, 'Migración & soporte')
  await webhook.drain()
  assert.equal(requests.length, 2)
  const eventId = 'service.created:' + id
  for (const req of requests) {
    assert.equal(req.endpoint, env.N8N_WEBHOOK_URL)
    assert.equal(req.method, 'POST')
    assert.equal(req.redirect, 'manual')
    assert.equal(req.headers['X-SCB-Token'], 'token-local')
    assert.equal(req.headers['Idempotency-Key'], eventId)
    assert.deepEqual(JSON.parse(req.body), {
      event: 'service.created', eventId, recipient: 'autor@grupoasesores.com.mx',
      serviceId: id, serviceUrl: 'https://scb.test/services?id=' + id,
      serviceName: 'Migración & soporte', businessId: 'SCB001', serviceType: 'Proyectos',
      creatorName: 'Autor Prueba', createdAt: stored.createdAt.toISOString(),
    })
  }
  const detail = (await request(path + '/' + id)).body
  const edited = await request(path + '/' + id, 'PUT', { ...detail, name: 'Editado' })
  assert.equal(edited.status, 200)
  assert.deepEqual(edited.body, { id })
  assert.equal((await request(path + '/' + id, 'DELETE')).status, 204)
  assert.equal(requests.length, 2)
  assert.deepEqual(Object.keys((await request('/api/auth/me')).body).sort(), ['expiresAt', 'user'])

  const minimal = await request(path, 'POST', { name: 'Sin código', type: 'CAP' })
  assert.equal(minimal.status, 201)
  await webhook.drain()
  assert.equal(requests.length, 3)
  const notice = JSON.parse(requests[2].body)
  assert.equal(notice.serviceId, minimal.body.id)
  assert.equal(notice.serviceName, 'Sin código')
  assert.equal(notice.businessId, '')
  assert.equal(notice.serviceType, 'Capacitación interna')
})

test('CA-49 · sin URL no se activa el webhook y un 401 no se reintenta ni revela secretos', async t => {
  const calls = []
  const errors = t.mock.method(console, 'error', () => {})
  assert.equal(serviceWebhook({}), undefined)
  const env = { CORS_ORIGIN: 'https://scb.test', N8N_WEBHOOK_URL: 'https://automation.example.invalid/private' }
  assert.equal(serviceWebhook({ ...env, N8N_WEBHOOK_URL: 'http://inseguro.invalid' }), undefined)
  const webhook = serviceWebhook(env, async (_, req) => {
    calls.push(req)
    return new Response('contenido privado', { status: 401 })
  })
  webhook.notify({
    id: 'id', name: 'Servicio privado', businessId: null, typeLabel: 'Staffing', createdAt: new Date(),
  }, 'staff@grupoasesores.com.mx', 'Autor Prueba')
  await webhook.drain()
  assert.equal(calls.length, 1)
  assert.equal(calls[0].headers['X-SCB-Token'], undefined)
  assert.doesNotMatch(JSON.stringify(errors.mock.calls.map(c => c.arguments)), /private|privado|Autor Prueba|@|https:/)
})
