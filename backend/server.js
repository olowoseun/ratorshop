// Load .env before any other module reads process.env
import 'dotenv/config.js'
import 'colors'

import app from './app.js'
import connectDB from './config/db.js'

connectDB()

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold)
})
