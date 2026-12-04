// Starts the real backend against a throwaway in-memory MongoDB seeded with sample data.
// Used by playwright.config.js (run through tsx so it can load the TypeScript backend); not for production.
import { execFileSync } from 'node:child_process'
import { MongoMemoryServer } from 'mongodb-memory-server'

const mongo = await MongoMemoryServer.create()
process.env.MONGO_URI = `${mongo.getUri()}ratorshop-e2e`

execFileSync(process.execPath, ['--import', 'tsx', 'backend/seeder.ts'], {
  stdio: 'inherit',
  env: process.env,
})

const stop = async () => {
  await mongo.stop()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)

await import('../backend/server.ts')
