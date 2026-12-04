import type { ErrorRequestHandler, RequestHandler } from 'express'

import { env } from '../config/env.js'

const notFound: RequestHandler = (req, res, next) => {
  const error = new Error(`Not found - ${req.originalUrl}`)
  res.status(404)
  next(error)
}

// Express recognises error handlers by their four parameters, so `_next` must stay.
const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  const duplicate = duplicateKeyMessage(err)
  const error = duplicate
    ? new Error(duplicate)
    : err instanceof Error
      ? err
      : new Error(String(err))
  const statusCode = duplicate
    ? 400
    : res.statusCode !== 200
      ? res.statusCode
      : (errorStatus(err) ?? 500)
  res.status(statusCode)
  res.json({
    message: error.message,
    stack: env.isProduction ? null : error.stack,
  })
}

/** A 4xx status carried by the error itself, e.g. InvalidFileTypeError. */
function errorStatus(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null || !('status' in err)) return undefined
  const { status } = err
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined
}

/**
 * A readable message for MongoDB's duplicate key error (code 11000), e.g. a taken email, instead
 * of the raw "E11000 duplicate key error collection: ..." text. Undefined for other errors.
 */
function duplicateKeyMessage(err: unknown): string | undefined {
  if (typeof err !== 'object' || err === null || !('code' in err) || err.code !== 11000) {
    return undefined
  }
  const keyValue = 'keyValue' in err ? err.keyValue : undefined
  const field =
    typeof keyValue === 'object' && keyValue !== null ? Object.keys(keyValue)[0] : undefined
  if (!field) return 'That value is already in use'
  return `${field.charAt(0).toUpperCase()}${field.slice(1)} is already in use`
}

export { notFound, errorHandler }
