import express from 'express'
import morgan from 'morgan'
import path from 'path'

import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorMiddleware.js'
import orderRouter from './routes/order.js'
import productRouter from './routes/product.js'
import uploadRouter from './routes/upload.js'
import userRouter from './routes/user.js'

const app = express()

if (env.isDevelopment) {
  app.use(morgan('dev'))
}

app.use(express.json())
app.use('/api/products', productRouter)
app.use('/api/users', userRouter)
app.use('/api/orders', orderRouter)
app.use('/api/uploads', uploadRouter)

app.get('/api/config/paypal', (req, res) => {
  res.send(env.paypalClientId)
})

// Paths are relative to the working directory: the app is started from the repository root.
const rootDir = path.resolve()
app.use('/uploads', express.static(path.join(rootDir, '/uploads')))

if (env.isProduction) {
  app.use(express.static(path.join(rootDir, '/frontend/build')))
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(rootDir, 'frontend', 'build', 'index.html'))
  })
}

app.use(notFound)
app.use(errorHandler)

export default app
