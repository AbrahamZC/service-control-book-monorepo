import { writeFileSync } from 'node:fs'
import { installationSQL, outputFile } from './installation.js'

// Exportación local de revisión. En Supabase el responsable del historial es Prisma.
writeFileSync(outputFile, installationSQL(), 'utf8')
console.log('SQL de ensayo en dist/scb-install.sql')
