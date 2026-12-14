import { connectionOptions, createDatabase } from '../dist/db/client.js'
import { migrationUrl } from '../db/target.js'
import { seedDemo } from './seed-demo.js'
import { readDemoStaff } from '../db/staff-demo.js'

async function run() {
  const url = migrationUrl(process.env)
  const staffOnly = process.argv[2] === '--staff'
  if (url !== process.env.SCB_PRISMA_URL) throw new Error('Destino de prueba inválido.')
  const staff = readDemoStaff()
  if (staffOnly && !staff.length) {
    console.error('Faltan los colaboradores en apps/api/.local/staff-demo.json.')
    process.exitCode = 1
    return
  }
  const db = createDatabase(connectionOptions(url), 'scb_demo')
  try {
    const result = await seedDemo(db, { staff, staffOnly })
    console.table(result)
    if (result.inactivos) {
      console.warn('Hay correos de prueba inactivos. Se conservó su estado.')
      process.exitCode = 1
    } else {
      console.log('Carga verificada en scb_demo.')
    }
  } finally {
    await db.$disconnect()
  }
}

run().catch(error => {
  const code = String(error?.code ?? '')
  console.error('No se pudo cargar scb_demo. Revisa db:status, la URI y la CA de Supabase.',
    /^[A-Z0-9_]{3,40}$/.test(code) ? code : '')
  process.exitCode = 1
})
