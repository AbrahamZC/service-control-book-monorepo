import { connectionOptions, createDatabase } from '../dist/db/client.js'
import { migrationUrl } from '../db/target.js'
import { seedDemo } from './seed-demo.js'

async function run() {
  const url = migrationUrl(process.env)
  if (url !== process.env.SCB_PRISMA_URL) throw new Error('Destino de prueba inválido.')
  const db = createDatabase(connectionOptions(url), 'scb_demo')
  try {
    const result = await seedDemo(db)
    console.table(result)
    console.log('Carga verificada en scb_demo. Consulta los servicios en Supabase.')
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
