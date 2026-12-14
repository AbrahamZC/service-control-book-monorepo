import type { Page } from '@playwright/test'
import { build } from 'vite'

export const api = 'https://api.scb.test'
export const clientId = 'tests.apps.googleusercontent.com'
export const session = () => ({
  user: { id: '1', staffId: '2', name: 'Ana Prueba' },
  expiresAt: new Date(Date.now() + 604800000).toISOString(),
})

// Servir los archivos compilados en memoria evita usar un puerto o una API real.
export async function compile(withCatalog: boolean, picker = false) {
  const result = await build({
    logLevel: 'error',
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(api),
      'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(clientId),
      'import.meta.env.VITE_GOOGLE_PICKER_API_KEY': JSON.stringify(picker ? 'key-test' : ''),
      'import.meta.env.VITE_GOOGLE_PICKER_APP_ID': JSON.stringify(picker ? '12345' : ''),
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

export async function serve(page: Page, files: Awaited<ReturnType<typeof compile>>, active = true) {
  await page.route('**/*', async route => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'https://scb.test') return route.abort()
    if (active && pathname === '/api/auth/me') return route.fulfill({ json: session() })
    const path = route.request().isNavigationRequest() ? '/index.html' : pathname
    const body = files.get(path)
    if (!body) return route.fulfill({ status: 404 })
    const contentType = path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css'
      : path.endsWith('.png') ? 'image/png' : 'text/html'
    await route.fulfill({ contentType, body: typeof body === 'string' ? body : Buffer.from(body) })
  })
}
