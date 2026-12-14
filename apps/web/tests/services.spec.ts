import { expect, test, type Page } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { compile, serve } from './web'
import { unzip, zip } from '../src/features/services/xlsxZip'

type Response = { status: number; body?: unknown }
type Person = { id: string; request: (url: string, method?: string, body?: string) => Promise<Response> }
type Harness = { close: () => Promise<void>; user: (name: string) => Promise<Person> }
let files: Awaited<ReturnType<typeof compile>>
let db: Harness
let user: Person
const harnessUrl = new URL('../../api/test/services-harness.js', import.meta.url)
test.skip(!existsSync(new URL('../../api/dist/app.js', import.meta.url)), 'Primero compilar la API para el ensayo conjunto.')
test.beforeAll(async () => {
  files = await compile(false, true)
  const { createHarness } = await import(harnessUrl.href)
  db = await createHarness()
  user = await db.user('Alba')
})
test.afterAll(async () => { await db?.close() })
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(6000)
  await serve(page, files, false)
  await page.route('https://scb.test/api/**', async route => {
    const req = route.request()
    const url = new URL(req.url())
    expect(req.postData() ?? '').not.toContain('drive-token-test')
    const result = await user.request(url.pathname + url.search, req.method(), req.postData() ?? undefined)
    await route.fulfill({ status: result.status, contentType: 'application/json', body: JSON.stringify(result.body) })
  })
})

async function checkToday(page: Page) {
  await button(page, 'Hoy').click()
  const day = page.locator('th[aria-current="date"]')
  await expect(day).toBeFocused()
  await expect.poll(() => day.evaluate(el => {
    const box = el.closest<HTMLElement>('[role="region"]')!
    const left = box.querySelector('th')!.getBoundingClientRect().right
    const right = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth
    const rect = el.getBoundingClientRect()
    return Math.abs((rect.left + rect.right - left - right) / 2)
  })).toBeLessThan(1)
}

const tab = (page: Page, name: string) => page.getByRole('tab', { name }).click()
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const fits = async (page: Page) => expect(await page.evaluate(() =>
  document.documentElement.scrollWidth <= innerWidth)).toBe(true)

test('CA-33, CA-38 y CA-39 · filtros, paginación y consulta sin permisos de edición', async ({ page }, info) => {
  await page.goto('/services')
  await expect(page.getByText('Sin coincidencias')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Personas · Alba Prueba' })).toBeVisible()
  await button(page, 'Limpiar filtros').click()
  await expect(page.getByText('Página 1 de 2')).toBeVisible()
  await page.screenshot({ path: info.outputPath('listado.png'), fullPage: true })
  await button(page, 'Página siguiente').click()
  await expect(page.getByText('Página 2 de 2')).toBeVisible()
  await button(page, 'Página anterior').click()
  await page.getByRole('button', { name: /Personas ·/ }).click()
  await page.getByLabel('Alba Prueba').check()
  await page.getByLabel('Ana Ejemplo').check()
  await button(page, 'Aplicar').click()
  await expect(page.getByRole('button', { name: 'Personas · 2 personas' })).toBeVisible()
  await expect(page.getByText('Página 1 de 2')).toBeVisible()
  await button(page, 'Limpiar filtros').click()
  await page.getByRole('link', { name: /^Servicio de prueba/ }).first().click()
  await expect(page.getByRole('tab')).toHaveCount(4)
  await expect(page.getByLabel('Nombre del servicio')).toHaveAttribute('readonly', '')
  await expect(page.getByRole('link', { name: 'Editar servicio' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Agregar/ })).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('consulta.png'), fullPage: true })
  await tab(page, 'Equipo')
  await expect(page.getByRole('region', { name: 'Calendario de ocupación' })).toBeVisible()
  await expect(page.getByRole('tabpanel').locator('input')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('consulta-equipo.png'), fullPage: true })
  await checkToday(page)
  const direct = new URL(page.url())
  await page.goto(direct.pathname + '/edit')
  await expect(page.getByText('Solo tienes acceso de consulta a este servicio.')).toBeVisible()
})

const codes = [
  ['VAC', 'rgb(237, 228, 255)'], ['COM', 'rgb(229, 246, 237)'], ['INC', 'rgb(235, 235, 235)'],
  ['AUS', 'rgb(255, 230, 230)'], ['FES', 'rgb(255, 240, 153)'],
]

test('CA-18, CA-34 a CA-37 y CA-41 a CA-43 · alta, cuatro pestañas, recarga, edición y baja con la API', async ({ page }, info) => {
  test.setTimeout(60000)
  await page.goto('/services/new')
  await button(page, 'Crear servicio').click()
  await expect(page.getByLabel('Nombre del servicio')).toBeFocused()
  await page.getByLabel('Nombre del servicio').fill('Integración de pagos')
  await page.getByLabel('Tipo de servicio').selectOption('PRY')
  await page.getByLabel('ID de negocio').fill('INT01')
  await page.getByLabel('Folder del servicio').fill('https://example.org/carpeta')
  await button(page, 'Agregar Autorizador').click()
  const staff = page.getByRole('combobox', { name: 'Staff' })
  await staff.fill('bruno')
  await staff.press('Enter')
  await page.getByLabel('Fecha de asignación').fill('2026-07-01')
  await page.screenshot({ path: info.outputPath('basica.png'), fullPage: true })
  await tab(page, 'Planificado')
  await page.getByLabel('Costo planificado').fill('1000.50')
  await page.getByLabel('Esfuerzo en horas').fill('120')
  const first = page.getByRole('region', { name: 'Definiciones' })
  await first.getByLabel('Inicio').fill('2026-07-01')
  await first.getByLabel('Fin').fill('2026-06-30')
  await tab(page, 'Equipo')
  await button(page, 'Crear servicio').click()
  await expect(first.getByLabel('Fin')).toBeFocused()
  await first.getByLabel('Fin').fill('2026-07-10')
  await page.screenshot({ path: info.outputPath('planificado.png'), fullPage: true })
  await tab(page, 'Equipo')
  await button(page, 'Agregar integrante').click()
  await staff.fill('Ana Ejemplo')
  await staff.press('Enter')
  await page.getByRole('combobox', { name: 'Perfil' }).selectOption('DAN')
  await button(page, 'Agregar').click()
  const plan = page.getByLabel('Ana Ejemplo · DAN · Plan · 2026-07-01')
  const actual = page.getByLabel('Ana Ejemplo · DAN · Real · 2026-07-01')
  await plan.fill('8')
  await plan.press('ArrowDown')
  await expect(actual).toBeFocused()
  await actual.fill('6')
  await actual.press('ArrowRight')
  await page.keyboard.type('vac')
  for (const [i, [code, bg]] of codes.entries()) {
    const input = page.getByLabel('Ana Ejemplo · DAN · Real · 2026-07-0' + (i + 2))
    if (i) await input.fill(code)
    await expect(input).toHaveValue(code)
    await expect(input.locator('..')).toHaveCSS('background-color', bg)
  }
  await expect(page.getByText('Día de la independencia', { exact: false }).first()).toContainText('Día del niño')
  await expect(page.getByText('$136.00 MXN', { exact: true })).toBeVisible()
  await expect(page.getByText('$102.00 MXN', { exact: true })).toBeVisible()
  await page.screenshot({ path: info.outputPath('equipo.png'), fullPage: true })
  await page.setViewportSize({ width: 360, height: 800 })
  await fits(page)
  const period = page.locator('[role="tabpanel"] span[aria-live="polite"]')
  await expect(period).toHaveText('Julio de 2026')
  await button(page, 'Mes siguiente').click()
  await expect(period).toHaveText('Agosto de 2026')
  await button(page, 'Mes anterior').click()
  await expect(period).toHaveText('Julio de 2026')
  await page.locator('[data-date="2026-08-01"]').evaluate(el => {
    el.scrollIntoView({ inline: 'center', block: 'nearest' })
  })
  await expect(period).toHaveText('Julio de 2026 - Agosto de 2026')
  const end = page.getByLabel('Ana Ejemplo · DAN · Plan · 2026-09-30')
  await end.fill('25')
  await expect(end).toHaveAttribute('aria-invalid', 'true')
  await expect(end).toBeInViewport({ ratio: 0.95 })
  const cell = await end.boundingBox()
  const action = await button(page, 'Crear servicio').boundingBox()
  expect(cell!.y + cell!.height).toBeLessThan(action!.y)
  await page.screenshot({ path: info.outputPath('equipo-movil.png') })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await button(page, 'Mes siguiente').click()
  await expect(period).toHaveText(/Octubre de 2026/)
  await checkToday(page)
  await expect(page.getByText('$136.00 MXN', { exact: true })).toBeVisible()
  await button(page, 'Crear servicio').click()
  await expect(end).toBeFocused()
  await end.press('Delete')
  await page.setViewportSize({ width: 1280, height: 800 })
  await tab(page, 'Bitácora')
  await expect(page.getByLabel('Enlace al correo')).toHaveCount(15)
  await page.getByLabel('Enlace al correo').first().fill('http://example.org/a')
  await page.getByLabel('Enlace al video').first().fill('https://example.org/b')
  await button(page, 'Crear servicio').click()
  await expect(page.getByLabel('Enlace al correo').first()).toBeFocused()
  await page.getByLabel('Enlace al correo').first().fill('https://example.org/a')
  await page.screenshot({ path: info.outputPath('bitacora.png') })
  await button(page, 'Crear servicio').click()
  await expect(page.getByRole('heading', { name: 'Detalle del servicio' })).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue('Integración de pagos')
  await expect(page.getByLabel('Fecha de asignación')).toHaveValue('2026-07-01')
  await tab(page, 'Planificado')
  await expect(first.getByLabel('Fin')).toHaveValue('2026-07-10')
  await expect(page.getByLabel('Costo planificado')).toHaveValue('$1,000.50')
  await tab(page, 'Equipo')
  await expect(page.getByText('$136.00 MXN', { exact: true })).toBeVisible()
  await expect(page.getByText('$102.00 MXN', { exact: true })).toBeVisible()
  await expect(page.getByTitle('Ana Ejemplo · DAN · Plan · 2026-07-01')).toHaveText('8')
  for (const [i, [code, bg]] of codes.entries()) {
    const cell = page.getByTitle('Ana Ejemplo · DAN · Real · 2026-07-0' + (i + 2))
    await expect(cell).toHaveText(code)
    await expect(cell.locator('..')).toHaveCSS('background-color', bg)
  }
  await tab(page, 'Bitácora')
  await expect(page.getByRole('link', { name: 'https://example.org/b' })).toBeVisible()
  await page.getByRole('link', { name: 'Editar servicio' }).click()
  await expect(page.getByRole('tab', { name: 'Bitácora', selected: true })).toBeVisible()
  await expect(page.getByLabel('Enlace al video').first()).toHaveValue('https://example.org/b')
  await tab(page, 'Información básica')
  await page.getByLabel('Nombre del servicio').fill('Integración revisada')
  await button(page, 'Guardar cambios').click()
  await expect(page.getByRole('heading', { name: 'Detalle del servicio' })).toBeVisible()
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue('Integración revisada')
  await page.reload()
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue('Integración revisada')
  await page.getByRole('link', { name: 'Volver a Servicios' }).click()
  await button(page, 'Limpiar filtros').click()
  const remove = button(page, 'Dar de baja Integración revisada')
  await remove.click()
  await button(page, 'Cancelar').click()
  await remove.click()
  await button(page, 'Dar de baja').click()
  await expect(page.getByText('Se dio de baja el servicio.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Página 1 de 2')).toBeVisible()
  await expect(remove).toHaveCount(0)
})

test('CA-33 y CA-37 · carga y reintento, lista vacía y filtros en móvil', async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 800 })
  let release!: () => void
  const pending = new Promise<void>(done => { release = done })
  await page.route('**/api/services?*', async route => {
    await pending
    await route.fulfill({ status: 503, json: { status: 'unavailable' } })
  }, { times: 1 })
  await page.goto('/services')
  await expect(page.getByText('Cargando servicios…')).toBeVisible()
  release()
  await button(page, 'Reintentar').click()
  await expect(page.getByText('Sin coincidencias')).toBeVisible()
  await page.route('**/api/services?*', route => route.fulfill({
    json: { total: 0, page: 1, pageSize: 5, items: [] },
  }), { times: 1 })
  await button(page, 'Limpiar filtros').click()
  await expect(page.getByText('Aún no hay servicios')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Página 1 de 2')).toBeVisible()
  await fits(page)
  await page.screenshot({ path: info.outputPath('listado-movil.png'), fullPage: true })
  await page.getByLabel('Desde').fill('2026-08-02')
  await page.getByLabel('Hasta').fill('2026-07-30')
  await expect(page.getByText('Revisa el intervalo de fechas.')).toBeVisible()
})

test('CA-34 y CA-37 · errores de guardado, duplicado, cancelar, historial y descarte', async ({ page }, info) => {
  await page.goto('/services')
  await page.getByRole('link', { name: 'Nuevo servicio' }).click()
  const name = page.getByLabel('Nombre del servicio')
  await name.fill('Borrador de prueba')
  await page.getByLabel('Tipo de servicio').selectOption('STA')
  await page.getByLabel('ID de negocio').fill('SCBDEMO01')
  await button(page, 'Crear servicio').click()
  await expect(page.getByText('Este ID de negocio ya está registrado.')).toBeVisible()
  await page.getByLabel('ID de negocio').fill('NUEVO')
  await page.route('**/api/services', route => route.fulfill({ status: 503, json: { status: 'unavailable' } }), { times: 1 })
  await button(page, 'Crear servicio').click()
  await expect(page.getByText(/No se pudo completar/)).toBeVisible()
  await expect(name).toHaveValue('Borrador de prueba')
  await button(page, 'Cancelar').click()
  await button(page, 'Seguir editando').click()
  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Cambios sin guardar' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(name).toHaveValue('Borrador de prueba')
  await page.setViewportSize({ width: 360, height: 800 })
  for (const label of ['Información básica', 'Planificado', 'Equipo', 'Bitácora']) {
    await tab(page, label)
    await fits(page)
  }
  await page.screenshot({ path: info.outputPath('bitacora-movil.png'), animations: 'disabled' })
  await page.getByRole('link', { name: 'Volver a Servicios' }).click()
  await button(page, 'Descartar').click()
  await expect(page).toHaveURL('/services')
})

test('CA-44 · Google Picker opcional, cancelación, permisos y persistencia de enlaces', async ({ page }, info) => {
  await page.route('https://accounts.google.com/gsi/client**', route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      let requests = 0
      window.google = { accounts: { id: {}, oauth2: {
        initTokenClient(options) {
          if (options.scope !== 'https://www.googleapis.com/auth/drive.file' ||
            options.client_id !== 'tests.apps.googleusercontent.com' || options.hd !== 'grupoasesores.com.mx')
            throw Error('OAuth inesperado')
          return { requestAccessToken() {
            if (++requests === 1) options.callback({ error: 'access_denied' })
            else options.callback({ access_token: 'drive-token-test', expires_in: 3600 })
          } }
        },
        hasGrantedAllScopes() { return true }
      } } }
    `,
  }))
  await page.route('https://apis.google.com/js/api.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      const results = [
        { action: 'cancel' },
        { action: 'picked', docs: [{ mimeType: 'application/vnd.google-apps.folder', url: 'https://drive.google.com/drive/folders/abc' }] },
        { action: 'picked', docs: [{ id: 'doc_123', url: 'https://docs.google.com/document/d/doc_123/edit?usp=' + 'a'.repeat(80) }] },
        { action: 'picked', docs: [{ url: 'https://drive.google.com/file/d/video/view' }] },
        { action: 'error' }
      ]
      window.gapi = { load(name, options) {
        if (name !== 'picker') return options.onerror()
        window.google.picker = {
          DocsViewMode: { LIST: 'list' }, Action: { PICKED: 'picked', CANCEL: 'cancel', ERROR: 'error' },
          DocsView: class {
            setMode() { return this }
            setIncludeFolders() { return this }
            setEnableDrives() { return this }
            setSelectFolderEnabled(folder) { this.folder = folder; return this }
            setMimeTypes(mime) { this.mime = mime; return this }
          },
          PickerBuilder: class {
            setAppId(value) { if (value !== '12345') throw Error(); return this }
            setDeveloperKey(value) { if (value !== 'key-test') throw Error(); return this }
            setOAuthToken(value) { if (value !== 'drive-token-test') throw Error(); return this }
            setOrigin(origin) { if (origin !== location.origin) throw Error(); return this }
            setLocale(locale) { return this }
            addView(view) {
              if (view.folder !== (results.length >= 4) || view.folder && view.mime !== 'application/vnd.google-apps.folder')
                throw Error('Vista equivocada')
              return this
            }
            setCallback(callback) { this.callback = callback; return this }
            build() { return { setVisible: () => this.callback(results.shift()), dispose() {} } }
          }
        }
        options.callback()
      } }
    `,
  }))

  await page.goto('/services/new')
  await page.getByLabel('Nombre del servicio').fill('Enlaces de Drive')
  await page.getByLabel('Tipo de servicio').selectOption('CAP')
  const folder = page.getByLabel('Folder del servicio')
  const status = page.getByLabel('Liga del estatus')
  const chooseFolder = button(page, 'Elegir carpeta de Google Drive')
  const chooseFile = button(page, 'Elegir archivo de Google Drive')
  await folder.fill('https://example.org/original')
  await chooseFolder.click()
  await expect(page.getByText(/Sin permiso de Drive/)).toBeVisible()
  await chooseFolder.click()
  await expect(chooseFolder).toHaveAttribute('aria-busy', 'false')
  await expect(folder).toHaveValue('https://example.org/original')
  await chooseFolder.press('Enter')
  await expect(folder).toHaveValue('https://drive.google.com/drive/folders/abc')
  await chooseFile.click()
  await expect(status).toHaveValue('https://drive.google.com/open?id=doc_123')
  await page.screenshot({ path: info.outputPath('drive.png') })
  await tab(page, 'Bitácora')
  await expect(chooseFile).toHaveCount(30)
  await chooseFile.nth(3).click()
  const video = page.getByLabel('Enlace al video').nth(1)
  await expect(video).toHaveValue('https://drive.google.com/file/d/video/view')
  await expect(page.getByLabel('Enlace al video').first()).toHaveValue('')
  await chooseFile.nth(3).click()
  await expect(page.getByText(/No se pudo abrir Drive/)).toBeVisible()
  await expect(video).toHaveValue('https://drive.google.com/file/d/video/view')
  await page.getByLabel('Enlace al correo').nth(1).fill('https://example.org/correo')
  await button(page, 'Crear servicio').click()
  await expect(page.getByRole('heading', { name: 'Detalle del servicio' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: 'https://drive.google.com/open?id=doc_123' })).toBeVisible()
  await expect(chooseFolder).toHaveCount(0)
  await tab(page, 'Bitácora')
  await expect(chooseFile).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'https://example.org/correo' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'https://drive.google.com/file/d/video/view' })).toBeVisible()
  await page.getByRole('link', { name: 'Editar servicio' }).click()
  await expect(chooseFile).toHaveCount(30)
  await expect(video).toHaveValue('https://drive.google.com/file/d/video/view')
})

test('CA-45 a CA-48 · código global, horas, Excel y SCB con revisión de duplicados', async ({ page }, info) => {
  test.setTimeout(60000)
  const zone = await page.context().newCDPSession(page)
  await zone.send('Emulation.setTimezoneOverride', { timezoneId: 'America/Lima' })
  const code = page.getByLabel('Código del servicio')
  const file = page.locator('input[type="file"]')
  await page.goto('/services')
  await code.fill('scbdemo01')
  await code.press('Enter')
  await expect(page.getByText('SCBDEMO01', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: /^Editar / })).toHaveCount(0)
  await page.getByRole('link', { name: /^Servicio de prueba/ }).first().click()
  const download = async (format: string) => {
    await button(page, 'Exportar').click()
    const pending = page.waitForEvent('download', { timeout: 8000 })
    await button(page, format).click()
    const result = await pending
    const path = info.outputPath(result.suggestedFilename())
    await result.saveAs(path)
    return path
  }
  const book = await download('Excel (.xlsx)')
  const json = await download('SCB (.scbgapsi)')
  const original = JSON.parse(readFileSync(json, 'utf8'))
  expect(original.service.log).toHaveLength(1)
  expect(original.service.team.length).toBeGreaterThan(0)
  expect(original.service.canManage).toBeUndefined()
  expect(original.service.id).toBeUndefined()
  await page.getByRole('link', { name: 'Volver a Servicios' }).click()
  await button(page, 'Volver a mis filtros').click()
  await page.screenshot({ path: info.outputPath('busqueda.png') })
  const input = (data: unknown) => file.setInputFiles({ name: 'import.scbgapsi', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data)) })
  for (const bad of [{}, { ...original, version: 7 },
    { ...original, service: { ...original.service, folder: 'javascript:alert(1)' } },
    { ...original, service: { ...original.service, log: [...original.service.log, ...original.service.log] } }]) {
    await input(bad)
    await expect(page.getByRole('dialog', { name: 'No se pudo importar' })).toBeVisible()
    await page.keyboard.press('Escape')
  }
  await file.setInputFiles({ name: 'invalido.xlsx', mimeType: 'application/octet-stream', buffer: Buffer.from('abc') })
  await expect(page.getByRole('dialog', { name: 'No se pudo importar' })).toBeVisible()
  await page.keyboard.press('Escape')
  const parts = Object.fromEntries(await unzip(new Blob([readFileSync(book)])))
  const sheet = 'xl/worksheets/sheet1.xml'
  const changed = async (xml: string) => {
    const blob = await zip({ ...parts, [sheet]: xml })
    await file.setInputFiles({ name: 'editado.xlsx', mimeType: blob.type, buffer: Buffer.from(await blob.arrayBuffer()) })
  }
  await changed(parts[sheet].replace('<v>1</v>', '<f>1+1</f><v>2</v>'))
  await expect(page.getByText(/No se admiten fórmulas/)).toBeVisible()
  await page.keyboard.press('Escape')
  await changed(parts[sheet].replace('SCBDEMO01</t>', 'NUEVOID</t>').replace(original.service.name, 'Nombre en celda B7'))
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue('Nombre en celda B7')
  await expect(page.getByLabel('ID de negocio')).toHaveValue('NUEVOID')
  await button(page, 'Cancelar').click()
  await button(page, 'Descartar').click()
  await input({ ...original, service: { ...original.service, name: 'Ignorar nombre del archivo' } })
  await button(page, 'Abrir última versión').click()
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue(original.service.name)
  await page.getByRole('link', { name: 'Volver a Servicios' }).click()
  await file.setInputFiles(book)
  await expect(button(page, 'Crear copia sin ID')).toBeVisible()
  await page.screenshot({ path: info.outputPath('import.png'), animations: 'disabled' })
  await button(page, 'Crear copia sin ID').click()
  await expect(page.getByLabel('ID de negocio')).toHaveValue('')
  await expect(page.getByLabel('Nombre del servicio')).toHaveValue(original.service.name)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByLabel('ID de negocio').fill('SCBCOPY')
  await tab(page, 'Equipo')
  await expect(page.getByText('$136.00 MXN', { exact: true })).toBeVisible()
  await tab(page, 'Bitácora')
  await expect(page.getByLabel('Enlace al correo').first()).toHaveValue(original.service.log[0].email)
  await button(page, 'Registrar ahora').first().click()
  const stamp = page.locator('input[type="datetime-local"]').first()
  await expect(stamp).not.toHaveValue('')
  await stamp.fill('2026-12-14T16:49:00.123')
  await expect(stamp).toHaveValue('2026-12-14T16:49:00.123')
  await page.screenshot({ path: info.outputPath('registro.png'), animations: 'disabled' })
  await button(page, 'Crear servicio').click()
  await expect(page.getByRole('heading', { name: 'Detalle del servicio' })).toBeVisible()
  await tab(page, 'Bitácora')
  await expect(page.getByText(/16:49:00 GMT-05:00/)).toBeVisible()
  await zone.send('Emulation.setTimezoneOverride', { timezoneId: 'America/Mexico_City' })
  await page.reload()
  await tab(page, 'Bitácora')
  await expect(page.getByText(/15:49:00 GMT-06:00/)).toBeVisible()
  const copied = JSON.parse(readFileSync(await download('SCB (.scbgapsi)'), 'utf8'))
  expect(copied.service.log[1].at).toBe(Date.parse('2026-12-14T21:49:00.123Z'))
  expect(copied.service.log[0]).toEqual(original.service.log[0])
  expect(copied.service.milestones).toEqual(original.service.milestones)
  expect(copied.service.participants).toEqual(original.service.participants)
  expect(copied.service.team).toEqual(expect.arrayContaining(original.service.team))
  const second = await download('Excel (.xlsx)')
  await page.getByRole('link', { name: 'Volver a Servicios' }).click()
  await file.setInputFiles(second)
  await button(page, 'Crear copia sin ID').click()
  await tab(page, 'Bitácora')
  await expect(stamp).toHaveValue('2026-12-14T15:49:00.123')
  await button(page, 'Cancelar').click()
  await button(page, 'Descartar').click()
  await page.setViewportSize({ width: 360, height: 800 })
  await fits(page)
  await input({ ...copied, service: { ...copied.service, businessId: 'LIBRE' } })
  await expect(page.getByLabel('ID de negocio')).toHaveValue('LIBRE')
  await tab(page, 'Bitácora')
  await expect(stamp).toHaveValue('2026-12-14T15:49:00.123')
  await fits(page)
  await stamp.scrollIntoViewIfNeeded()
  await page.screenshot({ path: info.outputPath('hora-movil.png'), animations: 'disabled' })
})

test('CA-37, CA-40 y CA-47 · alta mínima, libro sin filas de muestra y caducidad durante edición', async ({ page }, info) => {
  await page.goto('/services/new')
  const name = page.getByLabel('Nombre del servicio')
  await name.fill('Servicio sin fechas')
  await page.getByLabel('Tipo de servicio').selectOption('CAP')
  await button(page, 'Crear servicio').click()
  await expect(page.getByRole('heading', { name: 'Detalle del servicio' })).toBeVisible()
  await button(page, 'Exportar').click()
  const pending = page.waitForEvent('download')
  await button(page, 'Excel (.xlsx)').click()
  const download = await pending
  const path = info.outputPath('vacio.xlsx')
  await download.saveAs(path)
  const xml = (await unzip(new Blob([readFileSync(path)]))).get('xl/worksheets/sheet1.xml')!
  expect(xml).toContain('r="A3" s="0"><v>0</v>')
  expect(xml).toContain('r="A4" s="0"><v>0</v>')
  expect(xml).toMatch(/<c r="F11" s="\d+"\/>/)
  await page.getByRole('link', { name: 'Volver a Servicios' }).click()
  await expect(page.getByRole('link', { name: 'Servicio sin fechas', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Editar Servicio sin fechas' }).click()
  await name.fill('Edición en curso')
  await page.route('**/api/auth/logout', route => route.fulfill({ status: 503, json: { status: 'unavailable' } }), { times: 1 })
  page.once('dialog', dialog => dialog.accept())
  await button(page, 'Cerrar sesión').click()
  await expect(page.getByText('No pudimos confirmar el cierre de sesión.', { exact: false })).toBeVisible()
  await button(page, 'Cancelar').click()
  await button(page, 'Seguir editando').click()
  await expect(name).toHaveValue('Edición en curso')
  await user.request('/api/auth/logout', 'POST')
  await button(page, 'Guardar cambios').click()
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('navigation', { name: 'Principal' })).toHaveCount(0)
  await expect(name).toHaveCount(0)
})
