import type { Challenge } from '../../api/auth'

type GoogleId = {
  initialize: (options: {
    client_id: string
    nonce: string
    hd: string
    auto_select: boolean
    callback: (result: { credential: string }) => void
  }) => void
  renderButton: (element: HTMLElement, options: {
    theme: 'outline'; size: 'large'; width: number; locale: string; text: 'signin_with'
  }) => void
  prompt: () => void
  cancel: () => void
  disableAutoSelect: () => void
}

declare global {
  interface Window { google?: { accounts?: { id?: GoogleId } } }
}

let script: Promise<GoogleId> | undefined
let onCredential: ((credential: string) => void) | undefined
let currentNonce: string | undefined

function loadGoogle() {
  script ??= new Promise<GoogleId>((resolve, reject) => {
    const tag = document.createElement('script')
    const fail = () => reject(new Error('Google no disponible'))
    const timeout = setTimeout(fail, 15000)
    tag.async = true
    tag.src = 'https://accounts.google.com/gsi/client?hl=es'
    tag.onload = () => {
      clearTimeout(timeout)
      const id = window.google?.accounts?.id
      if (id) resolve(id)
      else fail()
    }
    tag.onerror = () => { clearTimeout(timeout); fail() }
    document.head.appendChild(tag)
  })
  return script
}

// GIS admite una inicialización por documento. La credencial solo vive durante el intercambio.
export async function showGoogle(element: HTMLElement, challenge: Challenge,
  automatic: boolean, receive: (credential: string) => void) {
  const google = await loadGoogle()
  if (!element.isConnected) return
  if (currentNonce && currentNonce !== challenge.nonce) {
    window.location.reload()
    return
  }
  onCredential = receive
  if (!currentNonce) {
    google.initialize({
      client_id: challenge.clientId, hd: 'grupoasesores.com.mx',
      nonce: challenge.nonce, auto_select: automatic,
      callback: result => onCredential?.(result.credential),
    })
    currentNonce = challenge.nonce
  }
  google.renderButton(element, {
    theme: 'outline', size: 'large', width: Math.min(400, element.clientWidth), locale: 'es', text: 'signin_with',
  })
  if (automatic) google.prompt()
}

export function hideGoogle() {
  onCredential = undefined
  window.google?.accounts?.id?.cancel()
}

export function disableAutomaticLogin() {
  window.google?.accounts?.id?.disableAutoSelect()
}
