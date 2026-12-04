import jwt from 'jsonwebtoken'
import type { Types } from 'mongoose'

import { env } from '../config/env.js'

const generateToken = (id: Types.ObjectId | string): string => {
  return jwt.sign({ id: String(id) }, env.jwtSecret, {
    expiresIn: '30d',
  })
}

export default generateToken
