// Starts the real backend against a throwaway in-memory MongoDB seeded with sample data.
// Used by playwright.config.js; not for production.
import { execFileSync } from 'node:child_process'
import { MongoMemoryServer } from 'mongodb-memory-server'

const mongo = await MongoMemoryServer.create()
process.env.MONGO_URI = `${mongo.getUri()}ratorshop-e2e`

execFileSync(process.execPath, ['backend/seeder.js'], { stdio: 'inherit', env: process.env })

const stop = async () => {
  await mongo.stop()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)

await import('../backend/server.js')
