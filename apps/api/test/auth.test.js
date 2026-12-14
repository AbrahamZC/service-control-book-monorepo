import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { Readable } from 'node:stream'
import test from 'node:test'
import { generateKeyPair, SignJWT } from 'jose'
import { PGlite } from '@electric-sql/pglite'
import { createApp } from '../dist/app.js'
import { createDatabase } from '../dist/db/client.js'
import { install, PgMemoryStream } from './pg-memory.js'

const origin = 'https://scb.test'
const domain = 'grupoasesores.com.mx'
const clientId = 'tests.apps.googleusercontent.com'
const activeEmail = 'prueba_uno@' + domain
const key = await generateKeyPair('RS256')

function sign(nonce, overrides = {}, privateKey = key.privateKey) {
  const now = Math.floor(Date.now() / 1000)
  return new SignJWT({
    iss: 'https://accounts.google.com', sub: 'persona-1', aud: clientId, iat: now, exp: now + 3600,
    hd: domain, email: activeEmail, email_verified: true, nonce, ...overrides,
  }).setProtectedHeader({ alg: 'RS256', kid: 'local' }).sign(privateKey)
}

// Ejercita el listener HTTP en memoria, incluidas cabeceras, cuerpo y cookies.
function browser(server) {
  const cookies = new Map()
  function request(path, { method = 'GET', body = '', headers = {} } = {}) {
    const req = Readable.from([Buffer.from(body)])
    req.url = '/api/' + path
    req.method = method
    req.headers = { cookie: [...cookies.values()].join('; '), ...headers }
    if (method === 'POST') req.headers = { origin, 'content-type': 'application/json', ...req.headers }
    return new Promise(resolve => {
      const out = {}
      server.emit('request', req, {
        setHeader(name, value) { out[name] = value },
        end(data) {
          for (const line of out['Set-Cookie'] ?? []) {
            const pair = line.split(';')[0]
            const [name, value] = pair.split('=')
            if (value) cookies.set(name, pair)
            else cookies.delete(name)
          }
          resolve({ code: this.statusCode, headers: out, body: data && JSON.parse(data) })
        },
      })
    })
  }
  return {
    request, cookies,
    login: credential => request('auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
    me: () => request('auth/me'),
    logout: () => request('auth/logout', { method: 'POST' }),
  }
}

test('CA-01, CA-02 y CA-30 a CA-32 · Google, Staff y sesiones con las migraciones reales', async t => {
  const pg = await PGlite.create()
  await install(pg)
  await pg.exec('set search_path = public')
  const db = createDatabase({
    max: 1, user: 'postgres', database: 'postgres', ssl: false,
    stream: () => new PgMemoryStream(pg), connectionTimeoutMillis: 3000,
  }, 'scb_demo')
  t.after(async () => { await db.$disconnect(); await pg.close() })
  const config = { database: () => db, clientId, allowedDomain: domain, keys: async () => key.publicKey }
  const server = createApp(async () => true, origin, config)
  // Una dirección parecida no debe coincidir con el guion bajo.
  const add = (email, active = true) => db.staff.create({ data: { firstNames: 'Ana', lastNames: 'Prueba', email, active } })
  await add('pruebaxuno@' + domain)
  await add('inactivo@' + domain, false)
  const staff = await add(activeEmail.toUpperCase())
  assert.equal(await db.service.count(), 0)

  await t.test('sin sesión se deniega la API y se controlan origen, tamaño y formato del POST', async () => {
    const { request, login } = browser(server)
    assert.equal((await request('services')).code, 401)
    assert.equal((await request('auth/google')).code, 405)
    assert.equal((await login('sin-desafio')).code, 401)
    for (const [headers, body, expected] of [
      [{ origin: origin + '.example' }, '{}', 403],
      [{ origin: undefined }, '{}', 403],
      [{ 'content-type': 'text/plain' }, '{}', 415],
      [{}, '{', 400], [{}, '{}', 400], [{}, 'a'.repeat(17000), 413],
    ]) assert.equal((await request('auth/google', { method: 'POST', body, headers })).code, expected)
    const missing = createApp(async () => true, origin, { ...config, clientId: '' })
    assert.equal((await browser(missing).me()).code, 503)
  })

  await t.test('solo acepta tokens válidos de Google ligados a este navegador y al Staff previo', async () => {
    const web = browser(server)
    const challenge = await web.me()
    assert.equal(challenge.code, 401)
    assert.equal(challenge.body.clientId, clientId)
    const { nonce } = challenge.body
    const wrongKey = await generateKeyPair('RS256')
    assert.equal((await web.login(await sign(nonce, {}, wrongKey.privateKey))).code, 401)
    for (const value of [
      { iss: 'https://example.org' }, { aud: 'otro' }, { azp: 'otro' }, { exp: 5 },
      { iat: undefined }, { sub: '' }, { nonce: 'otro' }, { nonce: undefined },
    ]) assert.equal((await web.login(await sign(nonce, value))).code, 401)
    for (const value of [
      { hd: undefined }, { hd: 'otro.test' }, { email_verified: false }, { email_verified: 'true' },
      { email: 'prueba@gmail.com' }, { email: activeEmail + '.test' },
      { email: 'inactivo@' + domain }, { email: 'sin-staff@' + domain },
    ]) assert.equal((await web.login(await sign(nonce, value))).code, 403)
    assert.equal(await db.staff.count(), 3)
    assert.equal(await db.user.count(), 0)
    assert.equal(await db.session.count(), 0)
  })

  const web = browser(server)
  const login = async (browser, overrides) => browser.login(await sign((await browser.me()).body.nonce, overrides))
  await t.test('permite cero servicios, guarda solo la huella y restaura la sesión siete días sin ampliarla', async () => {
    const before = Date.now()
    const response = await login(web)
    assert.equal(response.code, 200)
    assert.equal(response.headers['Cache-Control'], 'no-store')
    const [cookie] = response.headers['Set-Cookie']
    assert.match(cookie, /^__Host-scb_session=.*; Path=\/; HttpOnly; SameSite=Lax; Max-Age=604800; Secure$/)
    const token = cookie.split(';')[0].split('=')[1]
    const stored = await db.session.findFirstOrThrow()
    assert.ok(stored.expiresAt.getTime() >= before + 604800000 && stored.expiresAt.getTime() <= Date.now() + 604800000)
    assert.deepEqual(Buffer.from(stored.tokenHash), createHash('sha256').update(token).digest())
    assert.equal(response.body.user.staffId, staff.id)
    assert.equal(response.body.user.name, 'Ana Prueba')
    assert.deepEqual(Object.keys(response.body.user).sort(), ['id', 'name', 'staffId'])
    assert.equal(JSON.stringify(response.body).includes(token), false)
    assert.deepEqual((await web.me()).body, response.body)
    assert.equal((await web.request('services')).code, 404)
    assert.equal((await login(browser(server), { sub: 'otro' })).code, 403)
    assert.equal((await login(browser(server), { email: 'pruebaxuno@' + domain })).code, 403)
    assert.equal(await db.user.count(), 1)
    assert.equal(await db.session.count(), 1)
  })

  await t.test('el cierre es idempotente, revoca solo la sesión actual y exige origen autorizado', async () => {
    const second = browser(server)
    assert.equal((await login(second)).code, 200)
    const oldCookie = web.cookies.get('__Host-scb_session')
    assert.equal((await web.request('auth/logout', { method: 'POST', headers: { origin: 'https://otra.test' } })).code, 403)
    assert.equal((await web.me()).code, 200)
    assert.equal((await web.logout()).code, 204)
    assert.equal(web.cookies.size, 0)
    assert.equal((await web.logout()).code, 204)
    assert.equal((await web.request('auth/me', { headers: { cookie: oldCookie } })).code, 401)
    assert.equal((await second.me()).code, 200)
    assert.equal(await db.user.count(), 1)
    await db.session.updateMany({ data: { createdAt: new Date(1000), expiresAt: new Date(2000) } })
    assert.equal((await second.me()).code, 401)
  })

  await t.test('dar de baja al colaborador invalida su sesión y una reactivación no la restaura', async () => {
    assert.equal((await login(web)).code, 200)
    const oldCookie = web.cookies.get('__Host-scb_session')
    await db.staff.update({ where: { id: staff.id }, data: { active: false } })
    assert.equal((await web.me()).code, 401)
    await db.staff.update({ where: { id: staff.id }, data: { active: true } })
    assert.equal((await web.request('auth/me', { headers: { cookie: oldCookie } })).code, 401)
  })
})
