import { createApp } from './app.js'
import { databaseProbe } from './db/health.js'

const db = databaseProbe(process.env.DATABASE_URL)
const server = createApp(db.check, process.env.CORS_ORIGIN, {
  database: db.client,
  schema: process.env.SCB_SCHEMA,
  clientId: process.env.GOOGLE_CLIENT_ID,
  allowedDomain: process.env.GOOGLE_ALLOWED_DOMAIN,
})
const port = Number(process.env.PORT || 10000)
server.listen(port, '0.0.0.0', () => console.log('SCB API en puerto', port))
process.once('SIGTERM', () => server.close(() => void db.close()))
