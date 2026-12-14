import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { migrationUrl, parseCommand } from './target.js'

const require = createRequire(import.meta.url)
const cli = resolve(dirname(require.resolve('prisma/package.json')), require('prisma/package.json').bin.prisma)

function prisma(args, url) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], {
      env: { ...process.env, SCB_PRISMA_URL: url },
      stdio: 'inherit',
    })
    child.once('error', () => reject(new Error('No se pudo iniciar Prisma.')))
    child.once('exit', code => code === 0 ? resolve() : reject(new Error(
      'Prisma no terminó la operación. Revisa el error anterior antes de volver a ejecutar el comando.',
    )))
  })
}

async function run() {
  const { command, schema } = parseCommand(process.argv.slice(2))
  if (command === 'reset') {
    const { localDemo } = await import('./local.js')
    await localDemo(true)
    return
  }
  if (command === 'studio-local') {
    const { localStudio } = await import('./local.js')
    await localStudio(url => prisma(['studio', '--browser', 'none'], url))
    return
  }
  if (existsSync('.env')) process.loadEnvFile('.env')
  const url = migrationUrl(process.env, { schema, studio: command === 'studio' })
  console.log(`Supabase SCB · esquema ${schema}`)
  if (command === 'studio') return prisma(['studio'], url)
  if (command === 'status') return prisma(['migrate', 'status'], url)
  if (command === 'staff') return prisma(['db', 'seed', '--', '--staff'], url)
  if (command === 'up' || command === 'migrate') await prisma(['migrate', 'deploy'], url)
  if (command === 'up' || command === 'seed') await prisma(['db', 'seed'], url)
}

run().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
