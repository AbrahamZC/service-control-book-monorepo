export function apiFetch(path: string, method: string, body?: object, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(90000)
  return fetch('/api/' + path, {
    method, credentials: 'same-origin', cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
}
