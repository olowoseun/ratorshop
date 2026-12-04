import request from 'supertest'
import type { Types } from 'mongoose'

import app from '../app.js'
import products from '../data/products.js'
import Product from '../models/product.js'
import User from '../models/user.js'

export const api = () => request(app)

export const PASSWORD = 'secret123'

export async function createUser({
  isAdmin = false,
  email,
}: { isAdmin?: boolean; email?: string } = {}) {
  const user = await User.create({
    name: isAdmin ? 'Admin' : 'Shopper',
    email: email ?? (isAdmin ? 'admin@test.dev' : 'shopper@test.dev'),
    password: PASSWORD,
    isAdmin,
  })
  const res = await api().post('/api/users/signin').send({ email: user.email, password: PASSWORD })
  return { user, token: res.body.token as string }
}

export async function seedProducts(owner: { _id: Types.ObjectId }) {
  return Product.insertMany(products.map((p) => ({ ...p, user: owner._id })))
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` })
