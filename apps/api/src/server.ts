import { serviceWebhook } from './integrations/n8n.js'
import { createApp } from './app.js'
import { databaseProbe } from './db/health.js'

const db = databaseProbe(process.env.DATABASE_URL)
const webhook = serviceWebhook(process.env)
const server = createApp(db.check, process.env.CORS_ORIGIN, {
  database: db.client,
  serviceCreated: webhook?.notify,
  schema: process.env.SCB_SCHEMA,
  clientId: process.env.GOOGLE_CLIENT_ID,
  allowedDomain: process.env.GOOGLE_ALLOWED_DOMAIN,
})
const port = Number(process.env.PORT || 10000)
server.listen(port, '0.0.0.0', () => console.log('SCB API en puerto', port))
process.once('SIGTERM', () => server.close(async () => {
  await webhook?.drain()
  await db.close()
}))
