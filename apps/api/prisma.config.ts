import { defineConfig } from 'prisma/config'

// El ejecutor valida el destino y pasa la URL solo al subproceso necesario.
// Compilar, validar y generar Prisma Client no requiere conexión ni secretos.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'db/migrations',
    seed: 'node prisma/seed.js',
  },
  datasource: { url: process.env.SCB_PRISMA_URL ?? '' },
})
