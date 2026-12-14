export function localInstant(at: number) {
  const offset = -new Date(at).getTimezoneOffset()
  const pad = (v: number) => String(Math.abs(v)).padStart(2, '0')
  const zone = 'GMT' + (offset < 0 ? '-' : '+') + pad(Math.trunc(offset / 60)) + ':' + pad(offset % 60)
  const local = new Date(at + offset * 60000).toISOString().slice(0, 23)
  return { local, zone }
}

export function formatInstant(at: number, precise = false) {
  const { local, zone } = localInstant(at)
  const [year, month, day] = local.slice(0, 10).split('-')
  return (precise ? local.replace('T', ' ') : day + '/' + month + '/' + year + ' ' + local.slice(11, 19)) + ' ' + zone
}
