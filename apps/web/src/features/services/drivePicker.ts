import { useEffect, useRef } from 'react'
import { loadGoogle, loadGoogleScript } from '../auth/google'
import { validLink } from './model'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()
const appId = import.meta.env.VITE_GOOGLE_PICKER_APP_ID?.trim()
const key = import.meta.env.VITE_GOOGLE_PICKER_API_KEY?.trim()
const configured = clientId && key && /^\d+$/.test(appId)
const scope = 'https://www.googleapis.com/auth/drive.file'
const folderType = 'application/vnd.google-apps.folder'

type Token = { value: string; expires: number }
type TokenResponse = { access_token?: string; expires_in: number; error?: string }
type DriveItem = { id?: string; url?: string; mimeType?: string; resourceKey?: string }
type View = {
  setIncludeFolders(value: boolean): View
  setSelectFolderEnabled(value: boolean): View
  setMimeTypes(types: string): View
  setEnableDrives(value: boolean): View
  setMode(mode: string): View
}
type Builder = {
  addView(view: View): Builder
  setLocale(language: string): Builder
  setDeveloperKey(key: string): Builder
  setAppId(id: string): Builder
  setOAuthToken(token: string): Builder
  setOrigin(origin: string): Builder
  setCallback(callback: (data: { action: string; docs?: DriveItem[] }) => void): Builder
  build(): { setVisible(show: boolean): void; dispose(): void }
}
type Picker = {
  DocsView: new () => View
  DocsViewMode: { LIST: string }
  Action: { PICKED: string; CANCEL: string; ERROR: string }
  PickerBuilder: new () => Builder
}

declare global {
  interface GoogleAccounts {
    oauth2?: {
      initTokenClient(options: {
        client_id: string; scope: string; hd: string; prompt: string; include_granted_scopes: boolean
        callback: (response: TokenResponse) => void
        error_callback: (error: { type: string }) => void
      }): { requestAccessToken(): void }
      hasGrantedAllScopes(response: TokenResponse, scope: string): boolean
    }
  }
  interface GoogleServices { picker?: Picker }
  interface Window {
    gapi?: { load(name: string, options: {
      callback(): void; onerror(): void; timeout: number; ontimeout(): void
    }): void }
  }
}

export class DriveError extends Error {}

let library: Promise<Picker> | undefined
function loadPicker() {
  library ??= (async () => {
    if (!window.gapi) await loadGoogleScript('https://apis.google.com/js/api.js')
    const api = window.gapi
    if (!api) throw new Error()
    return new Promise<Picker>((resolve, reject) => {
      api.load('picker', {
        callback: () => window.google?.picker ? resolve(window.google.picker) : reject(),
        onerror: reject, timeout: 15000, ontimeout: reject,
      })
    })
  })().catch(error => { library = undefined; throw error })
  return library
}

function authorize() {
  return new Promise<Token | undefined>((resolve, reject) => {
    const oauth = window.google?.accounts?.oauth2
    if (!oauth) return reject()
    oauth.initTokenClient({
      client_id: clientId, hd: 'grupoasesores.com.mx', scope, prompt: '', include_granted_scopes: false,
      callback(response) {
        if (response.error || !response.access_token || !oauth.hasGrantedAllScopes(response, scope)) {
          return reject(new DriveError('Sin permiso de Drive. Puedes pegar el enlace HTTPS.'))
        }
        resolve({ value: response.access_token, expires: Date.now() + Number(response.expires_in) * 1000 })
      },
      error_callback({ type }) {
        if (type === 'popup_closed') resolve(undefined)
        else reject(new DriveError('Permite las ventanas emergentes de Google o pega el enlace HTTPS.'))
      },
    }).requestAccessToken()
  })
}

function link(item: DriveItem | undefined, folder: boolean, max: number) {
  if (!item || (item.mimeType && (item.mimeType === folderType) !== folder)) throw new DriveError(
    folder ? 'Selecciona una carpeta de Drive.' : 'Selecciona un archivo de Drive.')
  const url = item.url ?? ''
  if (validLink(url) && url.length <= max) return url
  // Algunos enlaces de Docs con parámetros superan los 100 caracteres de estatus.
  if (item.id && /^[\w-]+$/.test(item.id)) {
    const short = new URL('https://drive.google.com/' + (folder ? 'drive/folders/' + item.id : 'open'))
    if (!folder) short.searchParams.set('id', item.id)
    const resourceKey = item.resourceKey || (validLink(url) && new URL(url).searchParams.get('resourcekey'))
    if (resourceKey) short.searchParams.set('resourcekey', resourceKey)
    if (short.href.length <= max) return short.href
  }
  throw new DriveError('No se pudo obtener una URL compatible. Pega el enlace HTTPS.')
}

function show(api: Picker, token: string, folder: boolean, signal: AbortSignal) {
  return new Promise<DriveItem | undefined>((resolve, reject) => {
    function view(shared: boolean) {
      const docs = new api.DocsView().setMode(api.DocsViewMode.LIST)
        .setIncludeFolders(true).setSelectFolderEnabled(folder)
      if (folder) docs.setMimeTypes(folderType)
      if (shared) docs.setEnableDrives(true)
      return docs
    }
    const picker = new api.PickerBuilder().setAppId(appId).setDeveloperKey(key)
      .setOAuthToken(token).setOrigin(window.location.origin).setLocale('es')
      .addView(view(false)).addView(view(true))
      .setCallback(({ action, docs }) => {
        if (action === api.Action.CANCEL) return close()
        if (action === api.Action.PICKED && docs?.[0]) return close(docs[0])
        if (action === api.Action.ERROR || action === api.Action.PICKED) {
          reject(new Error())
          close()
        }
      }).build()
    function cancel() { close() }
    function close(item?: DriveItem) {
      signal.removeEventListener('abort', cancel)
      picker.dispose()
      resolve(item)
    }
    signal.addEventListener('abort', cancel, { once: true })
    picker.setVisible(true)
  })
}

export function useDrivePicker(editable: boolean) {
  // El token se comparte solo entre los campos de este formulario y se descarta al salir.
  const token = useRef<Token | undefined>(undefined)
  useEffect(() => {
    if (editable && configured) void loadGoogle().catch(() => {})
  }, [editable])

  return async (folder: boolean, signal: AbortSignal, max = Infinity) => {
    if (!configured) throw new DriveError('Drive no está configurado. Puedes pegar el enlace HTTPS.')
    try {
      if (!token.current || !(token.current.expires > Date.now() + 60000)) {
        if (!window.google?.accounts?.oauth2) await loadGoogle()
        if (signal.aborted) return
        const grant = await authorize()
        if (!grant || signal.aborted) return
        token.current = grant
      }
      const api = await loadPicker()
      if (signal.aborted) return
      const item = await show(api, token.current.value, folder, signal)
      if (item) return link(item, folder, max)
    } catch (error) {
      if (error instanceof DriveError) throw error
      token.current = undefined
      throw new DriveError('No se pudo abrir Drive. Reintenta o pega el enlace HTTPS.')
    }
  }
}

export type PickDrive = ReturnType<typeof useDrivePicker>
