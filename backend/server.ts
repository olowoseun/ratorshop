// Load .env before any other module reads process.env
import 'dotenv/config'
import 'colors'

import app from './app.js'
import connectDB from './config/db.js'
import { env } from './config/env.js'

void connectDB()

const PORT = env.port

app.listen(PORT, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${PORT}`.yellow.bold)
})
