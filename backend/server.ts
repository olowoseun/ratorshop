// Load .env before any other module reads process.env
import 'dotenv/config'
import colors from 'colors'

import app from './app.js'
import connectDB from './config/db.js'
import { env } from './config/env.js'

void connectDB()

const PORT = env.port

app.listen(PORT, () => {
  console.log(colors.yellow.bold(`Server running in ${env.nodeEnv} mode on port ${PORT}`))
})
