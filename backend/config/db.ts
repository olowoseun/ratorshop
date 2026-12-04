import colors from 'colors'
import mongoose from 'mongoose'

import { env } from './env.js'

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.mongoUri)
    console.log(`MongoDB connected to ${conn.connection.host}`.cyan.underline)
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e)
    console.error(colors.red.underline.bold(`Error: ${message}`))
    process.exit(1)
  }
}

export default connectDB
