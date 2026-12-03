import request from 'supertest'

import app from '../app.js'
import User from '../models/user.js'
import Product from '../models/product.js'
import products from '../data/products.js'

export const api = () => request(app)

export const PASSWORD = 'secret123'

export async function createUser({ isAdmin = false, email } = {}) {
  const user = await User.create({
    name: isAdmin ? 'Admin' : 'Shopper',
    email: email ?? (isAdmin ? 'admin@test.dev' : 'shopper@test.dev'),
    password: PASSWORD,
    isAdmin,
  })
  const res = await api().post('/api/users/signin').send({ email: user.email, password: PASSWORD })
  return { user, token: res.body.token }
}

export async function seedProducts(owner) {
  return Product.insertMany(products.map((p) => ({ ...p, user: owner._id })))
}

export const auth = (token) => ({ Authorization: `Bearer ${token}` })
