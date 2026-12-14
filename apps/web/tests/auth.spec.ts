import { expect, test, type Page } from '@playwright/test'
import { clientId, compile, serve, session } from './web'

let production: Awaited<ReturnType<typeof compile>>
test.beforeAll(async () => { production = await compile(false) })

// El doble de Google solo vive en Playwright. No se descarga el SDK ni se usa una cuenta real.
async function setup(page: Page, auto = false) {
  await serve(page, production, false)
  const state = { active: false, deny: false, offline: false, failLogout: false, posted: 0, ttl: 604800000 }
  await page.route('https://accounts.google.com/gsi/client**', route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      let options
      window.google = { accounts: { id: {
        initialize(data) {
          if (data.hd !== 'grupoasesores.com.mx' || data.client_id !== '${clientId}' || data.nonce !== 'prueba')
            throw Error('Configuración incorrecta')
          options = data
        },
        renderButton(element, settings) {
          const button = document.createElement('button')
          button.textContent = 'Iniciar sesión con Google'
          button.style.cssText = 'font: 14px Arial; width: 100%; min-height: 40px; border: 1px solid #dadce0; border-radius: 4px'
          button.onclick = () => options.callback({ credential: 'credencial-de-prueba' })
          element.appendChild(button)
        },
        prompt() {
          document.body.dataset.prompted = 'yes'
          if (options.auto_select && ${auto}) options.callback({ credential: 'credencial-de-prueba' })
        },
        cancel() {},
        disableAutoSelect() {}
      } } }
    `,
  }))
  await page.route('https://scb.test/api/auth/**', async route => {
    const req = route.request()
    const path = new URL(req.url()).pathname
    if (state.offline) return route.abort()
    if (path === '/api/auth/logout') {
      expect(req.method()).toBe('POST')
      if (state.failLogout) return route.fulfill({ status: 503 })
      state.active = false
      return route.fulfill({ status: 204 })
    }
    if (path === '/api/auth/google') {
      state.posted++
      expect(req.method()).toBe('POST')
      expect(req.postDataJSON()).toEqual({ credential: 'credencial-de-prueba' })
      if (state.deny) return route.fulfill({ status: 403, json: { status: 'access_denied' } })
      state.active = true
    }
    if (!state.active) return route.fulfill({ status: 401, json: { nonce: 'prueba', clientId } })
    return route.fulfill({ json: { ...session(), expiresAt: new Date(Date.now() + state.ttl).toISOString() } })
  })
  return state
}

test('CA-30 · ingreso manual, retorno seguro, cabecera, recarga y cierre efectivo', async ({ page }, info) => {
  const state = await setup(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/services/SCB-024/edit?tab=1#equipo')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  const button = page.getByRole('button', { name: 'Iniciar sesión con Google' })
  await expect(button).toBeVisible()
  await page.screenshot({ path: info.outputPath('login.png') })
  await page.reload()
  await button.click()
  await expect(page).toHaveURL('/services/SCB-024/edit?tab=1#equipo')
  await expect(page.getByRole('banner')).toContainText('Ana Prueba')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Editar servicio' })).toBeVisible()
  expect(state.posted).toBe(1)
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('credencial')
  await page.goto('/login')
  await expect(page).toHaveURL('/')
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(page).toHaveURL('/login')
  await expect(button).toBeVisible()
  await expect(page.locator('body')).not.toHaveAttribute('data-prompted', 'yes')
  await page.goBack()
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  expect(state.posted).toBe(1)
})

test('CA-01 · One Tap y cierre sin reingreso automático', async ({ page }) => {
  const state = await setup(page, true)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Bienvenido a SCB' })).toBeVisible()
  state.failLogout = true
  const logout = page.getByRole('button', { name: 'Cerrar sesión' })
  await logout.click()
  await expect(page.getByRole('alert')).toContainText('cierre de sesión')
  state.failLogout = false
  await logout.click()
  await expect(page.getByRole('button', { name: 'Iniciar sesión con Google' })).toBeVisible()
  expect(state.posted).toBe(1)
  expect(state.active).toBe(false)
})

test('CA-02 y CA-31 · denegación, reintento con otra cuenta y vista móvil', async ({ page }, info) => {
  const state = await setup(page)
  state.deny = true
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/services')
  const button = page.getByRole('button', { name: 'Iniciar sesión con Google' })
  await button.click()
  await expect(page.getByRole('alert')).toContainText('Staff activo')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expect(page).toHaveURL('/login')
  await page.screenshot({ path: info.outputPath('denegado-movil.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  state.deny = false
  await button.click()
  await expect(page).toHaveURL('/services')
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
})

test('CA-32 · fallo al restaurar, reintento y vencimiento con la pestaña abierta', async ({ page }) => {
  const state = await setup(page)
  state.offline = true
  await page.goto('/services/new')
  await expect(page.getByRole('alert')).toContainText('conexión')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  state.offline = false
  state.active = true
  state.ttl = 1250
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('heading', { name: 'Nuevo servicio' })).toBeVisible()
  state.active = false
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('navigation')).toHaveCount(0)
})

test('CA-31 · error de configuración y carga fallida de Google no abren la zona privada', async ({ page }) => {
  await setup(page)
  await page.route('**/api/auth/me', route => route.fulfill({
    status: 401, json: { nonce: 'prueba', clientId: 'otro.apps.googleusercontent.com' },
  }))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('clientes distintos')
  await page.unroute('**/api/auth/me')
  await page.route('https://accounts.google.com/gsi/client**', route => route.abort())
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('alert')).toContainText('cargar el acceso de Google')
  await expect(page.getByRole('navigation')).toHaveCount(0)
})

test('CA-49 · enlace de n8n, login y retorno al detalle sin otorgar edición', async ({ page }) => {
  const state = await setup(page)
  const id = '561300ad-f440-45b9-a44b-98a32a13ffff'
  const link = '/services?id=' + id
  let reads = 0
  await page.route('**/api/lookups', route => route.fulfill({ json: {
    serviceTypes: [], roles: [], events: [], occupations: [], staff: [], profiles: [], holidays: [],
  } }))
  await page.route('**/api/services/' + id, route => {
    reads++
    return route.fulfill({ json: {
      id, name: 'Servicio del correo', businessId: '', canManage: false,
      type: 'PRY', participants: [], milestones: [], team: [], log: [], annex: '', status: '', folder: '',
    } })
  })
  await page.goto(link)
  await expect(page).toHaveURL('/login')
  await page.reload()
  expect(reads).toBe(0)
  await page.getByRole('button', { name: 'Iniciar sesión con Google' }).click()
  await expect(page).toHaveURL('/services/' + id)
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue('Servicio del correo')
  await expect(page.getByRole('link', { name: 'Editar servicio' })).toHaveCount(0)
  await page.goto(link)
  await expect(page).toHaveURL('/services/' + id)
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue('Servicio del correo')
  expect(state.posted).toBe(1)
  expect(reads).toBe(2)
  for (const value of ['', 'https%3A%2F%2Fexample.org', id + '&id=' + id]) {
    await page.goto('/services?id=' + value)
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
  }
  expect(reads).toBe(2)
})
