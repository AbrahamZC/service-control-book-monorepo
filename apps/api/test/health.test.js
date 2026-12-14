import assert from 'node:assert/strict'
import test from 'node:test'
import { createApp } from '../dist/app.js'
import { databaseProbe } from '../dist/db/health.js'

function client(check, allowed = '') {
  const server = createApp(check, allowed)
  return (url, method = 'GET', origin) => new Promise(resolve => {
    const headers = new Headers()
    server.emit('request', { url, method, headers: { origin } }, {
      setHeader(name, value) { headers.set(name, value) },
      writeHead(status) { this.status = status },
      end(body) { resolve(new Response(body, { status: this.status, headers })) },
    })
  })
}

test('CORS solo permite el origen configurado, incluido el 503 de la base', async () => {
  const origin = 'https://scb.example'
  const request = client(async () => false, origin + '/')
  for (const path of ['/health', '/health/db']) {
    const header = 'Access-Control-Allow-Origin'
    assert.equal((await request(path, 'GET', origin)).headers.get(header), origin)
    assert.equal((await request(path, 'GET', origin + '.other')).headers.get(header), null)
  }
})

test('una contraseña mal codificada se diagnostica sin exponer la URI', async t => {
  const log = t.mock.method(console, 'error', () => {})
  const db = databaseProbe('postgresql://user:privado%ZZ@example.invalid:5432/postgres')
  const response = await client(db.check)('/health/db')
  assert.equal(response.status, 503)
  assert.deepEqual(log.mock.calls.map(call => call.arguments), [['[health/db]', 'INVALID_ENCODING']])
})

test('la API funciona sin DATABASE_URL', async () => {
  const request = client(databaseProbe(undefined).check)
  assert.equal((await request('/health')).status, 200)
  assert.equal((await request('/health', 'HEAD')).status, 200)
  assert.equal((await request('/health/db')).status, 503)
  assert.equal((await request('/health/db', 'POST')).status, 405)
  assert.equal((await request('/')).status, 404)
})

test('la comprobación de base refleja éxito y oculta errores', async () => {
  let healthy = true
  const request = client(async () => {
    if (!healthy) throw Error('dato privado')
    return true
  })
  assert.equal((await request('/health/db')).status, 200)
  healthy = false
  const response = await request('/health/db')
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { status: 'unavailable' })
})
