import type { ErrorRequestHandler, RequestHandler } from 'express'

import { env } from '../config/env.js'

const notFound: RequestHandler = (req, res, next) => {
  const error = new Error(`Not found - ${req.originalUrl}`)
  res.status(404)
  next(error)
}

// Express recognises error handlers by their four parameters, so `_next` must stay.
const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  const error = err instanceof Error ? err : new Error(String(err))
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode
  res.status(statusCode)
  res.json({
    message: error.message,
    stack: env.isProduction ? null : error.stack,
  })
}

export { notFound, errorHandler }
