import type { NextFunction, Request, Response } from 'express'
import { describe, expect, it } from 'vitest'

import { errorHandler } from '../middleware/errorMiddleware.js'

/** A minimal Response that records what the handler sends. */
function fakeResponse(statusCode = 200) {
  const sent: { status?: number; body?: { message: string } } = {}
  const res = {
    statusCode,
    status(code: number) {
      sent.status = code
      return this
    },
    json(body: { message: string }) {
      sent.body = body
      return this
    },
  }
  return { res: res as unknown as Response, sent }
}

const run = (err: unknown, statusCode?: number) => {
  const { res, sent } = fakeResponse(statusCode)
  errorHandler(err, {} as Request, res, (() => {}) as NextFunction)
  return sent
}

describe('errorHandler', () => {
  it('turns a MongoDB duplicate key error into a readable 400', () => {
    // The shape the MongoDB driver throws for a unique index violation
    const err = Object.assign(new Error('E11000 duplicate key error collection: x.users'), {
      code: 11000,
      keyValue: { email: 'a@test.dev' },
    })
    expect(run(err)).toMatchObject({ status: 400, body: { message: 'Email is already in use' } })
  })

  it('keeps a status set by the route, and defaults to 500', () => {
    expect(run(new Error('Nope'), 404)).toMatchObject({ status: 404, body: { message: 'Nope' } })
    expect(run(new Error('Boom'))).toMatchObject({ status: 500, body: { message: 'Boom' } })
  })
})
