import { test, expect, type Page } from '@playwright/test'
import { build } from 'vite'

const catalog = '/dev/design-system'
const api = 'https://api.scb.test'

// Servir los archivos compilados en memoria evita usar un puerto o una API real.
async function compile(withCatalog: boolean) {
  const result = await build({
    logLevel: 'error',
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(api),
      ...(withCatalog && { 'import.meta.env.DEV': 'true' }),
    },
    build: { write: false },
  })
  const files = new Map<string, string | Uint8Array>()
  for (const bundle of [result].flat()) {
    if (!('output' in bundle)) throw new Error('Las pruebas requieren una compilación sin modo watch.')
    for (const file of bundle.output) {
      files.set('/' + file.fileName, file.type === 'chunk' ? file.code : file.source)
    }
  }
  return files
}

async function serve(page: Page, files: Awaited<ReturnType<typeof compile>>) {
  await page.route('**/*', async route => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'https://scb.test') return route.abort()
    const path = pathname === '/' || pathname === catalog ? '/index.html' : pathname
    const body = files.get(path)
    if (!body) return route.fulfill({ status: 404 })
    const contentType = path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html'
    await route.fulfill({ contentType, body: typeof body === 'string' ? body : Buffer.from(body) })
  })
}

let examples: Awaited<ReturnType<typeof compile>>
test.beforeAll(async () => { examples = await compile(true) })
test.beforeEach(async ({ page }) => { await serve(page, examples) })

test('CA-13 · medidas y estados de los botones y campos', async ({ page }) => {
  await page.goto(catalog)
  const field = page.getByLabel('Campo vacío')
  await expect(field).toHaveCSS('height', '40px')
  await expect(field).toHaveCSS('border-radius', '4px')
  const before = await field.boundingBox()
  await field.click()
  await expect(field).toHaveCSS('box-shadow', /rgb\(8, 92, 188\).*2px/)
  expect(await field.boundingBox()).toEqual(before)
  await page.getByRole('link', { name: 'Botones' }).click()
  const primary = page.getByRole('button', { name: 'Nuevo servicio' })
  await expect(primary).toHaveCSS('height', '48px')
  await expect(primary).toHaveCSS('background-color', 'rgb(8, 92, 188)')
  await expect(page.locator('button[aria-busy=true]:disabled')).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Eliminar' })).toBeDisabled()
  await primary.click()
  await expect(page.getByRole('status')).toContainText('Primario')
})

test('CA-14 · validación, ayuda, contador y controles de captura', async ({ page }) => {
  await page.goto(catalog)
  const name = page.getByLabel('Nombre del servicio')
  await name.fill(' ')
  await page.getByRole('button', { name: 'Validar ejemplo' }).click()
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(name).toHaveAccessibleDescription('Escribe un nombre para continuar. 1 / 60')
  await name.fill('Ejemplo')
  await expect(name).toHaveAccessibleDescription('7 / 60')
  await expect(page.getByLabel('Solo lectura')).not.toBeEditable()
  await expect(page.getByLabel('Deshabilitado', { exact: true })).toBeDisabled()
  const invalid = page.getByLabel('Con validación')
  await invalid.hover()
  await expect(invalid).toHaveCSS('box-shadow', /rgb\(255, 0, 0\).*1px/)
  await invalid.fill('SCB')
  await expect(invalid).toHaveAttribute('aria-invalid', 'false')
  await page.getByLabel('Tipo de servicio').selectOption('STA')
  await page.getByLabel('Fecha de inicio').fill('2026-12-14')
  await page.getByLabel('Observaciones', { exact: true }).fill('Nota')
  await expect(page.getByLabel('Observaciones', { exact: true })).toHaveAccessibleDescription('4 / 160')
  await page.getByLabel('Incluir observaciones').uncheck()
  const hours = page.getByLabel('Esfuerzo en horas')
  await hours.fill('-1')
  await page.getByRole('button', { name: 'Validar ejemplo' }).click()
  await expect(hours).toBeFocused()
  await hours.fill('42')
  await page.getByRole('button', { name: 'Validar ejemplo' }).click()
  await expect(page.getByText('Ejemplo validado.', { exact: false })).toBeVisible()
})

test('CA-14 · autocompletado con flechas, búsqueda sin tildes y Escape', async ({ page }) => {
  await page.goto(catalog)
  const person = page.getByRole('combobox', { name: 'Responsable' })
  await person.fill('andres')
  await expect(page.getByRole('option', { name: 'Andrés López' })).toBeVisible()
  await person.press('ArrowDown')
  await person.press('Enter')
  await expect(person).toHaveValue('Andrés López')
  await person.press('ArrowUp')
  await person.press('Escape')
  await expect(person).toHaveAttribute('aria-expanded', 'false')
  await expect(person).toHaveValue('Andrés López')
  await person.fill('sin resultados')
  await expect(page.getByText('Sin coincidencias')).toBeVisible()
  await person.fill('ana')
  await page.getByRole('option', { name: 'Ana Torres' }).click()
  await expect(person).toHaveValue('Ana Torres')
  await person.click()
  await page.getByRole('option', { name: 'José Ramírez' }).click()
  await expect(person).toHaveValue('José Ramírez')
})

test('CA-14 · importe en pesos con centavos', async ({ page }) => {
  await page.goto(catalog)
  const cost = page.getByLabel('Costo planificado')
  await expect(cost).toHaveValue('$12,500.50')
  await cost.focus()
  await expect(cost).toHaveValue('12500.50')
  await cost.fill('420,09')
  await cost.blur()
  await expect(cost).toHaveValue('$420.09')
  await cost.focus()
  await cost.fill('$1,205.03')
  await cost.press('Tab')
  await expect(cost).toHaveValue('$1,205.03')
  await expect(page.locator('input[name=cost]')).toHaveValue('1205.03')
})

test('CA-15 · límites de paginación y detalle de la fila', async ({ page }) => {
  await page.goto(catalog + '#tablas')
  const previous = page.getByRole('button', { name: 'Página anterior' })
  const next = page.getByRole('button', { name: 'Página siguiente' })
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(next).toBeDisabled()
  await expect(page.getByText('Página 2 de 2')).toBeVisible()
  const detail = page.getByRole('button', { name: 'Consultar SCB-004' })
  await detail.click()
  await expect(page.getByRole('dialog')).toContainText('Taller de accesibilidad')
  await page.keyboard.press('Escape')
  await expect(detail).toBeFocused()
  await previous.click()
  await expect(page.getByText('SCB-001')).toBeVisible()
})

test('CA-15 · diálogo, panel lateral, foco y aviso descartable', async ({ page }) => {
  await page.goto(catalog + '#mensajes')
  const modal = page.getByRole('dialog')
  for (const name of ['Abrir diálogo', 'Abrir panel lateral']) {
    const opener = page.getByRole('button', { name })
    await opener.click()
    await expect(modal).toBeVisible()
    await expect(modal.getByRole('button', { name: 'Cerrar' })).toBeFocused()
    await expect(modal).toHaveCSS('width', '432px')
    await page.keyboard.press('Escape')
    await expect(modal).not.toBeVisible()
    await expect(opener).toBeFocused()
  }
  await page.getByRole('button', { name: 'Mostrar aviso' }).click()
  await expect(page.getByText('Acción completada.')).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar aviso' }).click()
  await expect(page.getByText('Acción completada.')).not.toBeVisible()
})

for (const width of [360, 1280]) {
  test('CA-16 · catálogo a ' + width + ' px', async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 880 })
    await page.goto(catalog)
    await expect(page.getByRole('heading', { name: 'Controles de captura' })).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath('formularios.png'), fullPage: true })
    const links = page.getByRole('navigation', { name: 'Secciones del catálogo' }).getByRole('link')
    for (const link of await links.all()) {
      await link.click()
      await expect(link).toHaveAttribute('aria-current', 'page')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await expect(page.getByRole('button', { name: /Acción #085cbc/i })).toBeVisible()
    await page.getByRole('link', { name: 'Tablas' }).click()
    const table = page.getByRole('region', { name: 'Servicios de ejemplo' })
    await expect(table).toBeVisible()
    expect(await table.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(width === 360)
    await page.getByRole('link', { name: 'Mensajes y paneles' }).click()
    await page.getByRole('button', { name: 'Abrir panel lateral' }).click()
    await expect(page.getByRole('dialog')).toHaveCSS('width', Math.min(width, 432) + 'px')
    await page.getByRole('button', { name: 'Listo' }).click()
    await expect(page.getByRole('dialog')).not.toBeVisible()
  })
}

test('CA-12 y CA-16 · producción sin catálogo, fallo parcial y reintento', async ({ page }) => {
  const production = await compile(false)
  const code = [...production.values()].join('')
  expect(code).not.toContain(catalog)
  expect(code).not.toContain('Portal de proveedores')
  expect(code).not.toContain('Restablecer ejemplos')
  await serve(page, production)
  let respond!: () => void
  const pending = new Promise<void>(resolve => { respond = resolve })
  let available = false
  await page.route(api + '/health**', async route => {
    const down = !available && route.request().url().endsWith('/db')
    await pending
    await route.fulfill({
      status: down ? 503 : 200,
      json: { status: down ? 'unavailable' : 'ok' },
      headers: { 'Access-Control-Allow-Origin': 'https://scb.test' },
    })
  })
  await page.goto('/')
  const check = page.getByRole('button')
  await check.click()
  await expect(check).toBeDisabled()
  await expect(page.locator('dd', { hasText: 'Comprobando' })).toHaveCount(2)
  respond()
  await expect(page.locator('dd')).toHaveText(['Conectado', 'No disponible'])
  available = true
  await check.click()
  await expect(page.locator('dd')).toHaveText(['Conectado', 'Conectado'])
})
