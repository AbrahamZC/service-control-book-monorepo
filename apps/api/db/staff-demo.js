import { existsSync, readFileSync } from 'node:fs'

const file = new URL('../.local/staff-demo.json', import.meta.url)

export function readDemoStaff() {
  if (!existsSync(file)) return []
  const rows = JSON.parse(readFileSync(file, 'utf8'))
  const emails = new Set()
  return rows.map(row => {
    const firstNames = row.firstNames?.trim()
    const lastNames = row.lastNames?.trim()
    const email = row.email?.trim().toLowerCase()
    if (!firstNames || !lastNames || !/^[^@\s]+@grupoasesores\.com\.mx$/.test(email) || emails.has(email)) {
      throw new Error('Revisa nombres, apellidos y correos corporativos únicos en .local/staff-demo.json.')
    }
    emails.add(email)
    return { firstNames, lastNames, email }
  })
}
