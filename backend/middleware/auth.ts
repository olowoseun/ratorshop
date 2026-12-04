import type { Request, RequestHandler, Response } from 'express'
import asyncHandler from 'express-async-handler'
import jwt from 'jsonwebtoken'
import { isValidObjectId } from 'mongoose'

import { env } from '../config/env.js'
import User, { type UserDocument } from '../models/user.js'

/** Verifies the token and returns the user id it was issued for. Throws if invalid. */
function readUserId(token: string): string {
  const decoded = jwt.verify(token, env.jwtSecret)
  if (
    typeof decoded === 'string' ||
    typeof decoded.id !== 'string' ||
    !isValidObjectId(decoded.id)
  ) {
    throw new Error('Malformed token payload')
  }
  return decoded.id
}

const requireAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer') ? authHeader.split(' ')[1] : undefined

  if (!token) {
    res.status(401)
    throw new Error('Not authorised. No token.')
  }

  let userId: string
  try {
    userId = readUserId(token)
  } catch (err) {
    console.error(err)
    res.status(401)
    throw new Error('Not authorized, no token.')
  }

  const user = await User.findById(userId).select('-password')
  if (!user) {
    res.status(401)
    throw new Error('Not authorised. User no longer exists.')
  }

  req.user = user
  next()
})

const isAdmin: RequestHandler = (req, res, next) => {
  if (req.user?.isAdmin) {
    next()
    return
  }
  res.status(401)
  throw new Error('Not authorised as an admin')
}

/**
 * The signed-in user for handlers mounted behind requireAuth.
 * Responds 401 if it is missing, which only happens if a route forgot requireAuth.
 */
function getAuthUser(req: Request, res: Response): UserDocument {
  if (!req.user) {
    res.status(401)
    throw new Error('Not authorised. No token.')
  }
  return req.user
}

export { requireAuth, isAdmin, getAuthUser }
