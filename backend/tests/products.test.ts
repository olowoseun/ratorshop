import { describe, expect, it } from 'vitest'
import { api, auth, createUser, seedProducts } from './helpers.js'

describe('products API', () => {
  it('lists products with pagination', async () => {
    const { user } = await createUser({ isAdmin: true })
    const seeded = await seedProducts(user)
    const res = await api().get('/api/products')
    expect(res.status).toBe(200)
    expect(res.body.page).toBe(1)
    expect(res.body.pages).toBe(Math.ceil(seeded.length / 10))
    expect(res.body.products.length).toBe(Math.min(seeded.length, 10))
  })

  it('filters products by keyword', async () => {
    const { user } = await createUser({ isAdmin: true })
    await seedProducts(user)
    const res = await api().get('/api/products').query({ keyword: 'iphone' })
    expect(res.status).toBe(200)
    expect(res.body.products).toHaveLength(1)
    expect(res.body.products[0].name).toMatch(/iPhone/)
  })

  it('treats regex characters in the keyword literally', async () => {
    const { user } = await createUser({ isAdmin: true })
    await seedProducts(user)

    const dotStar = await api().get('/api/products').query({ keyword: '.*' })
    expect(dotStar.status).toBe(200)
    expect(dotStar.body.products).toHaveLength(0)

    const broken = await api().get('/api/products').query({ keyword: '(' })
    expect(broken.status).toBe(200)
    expect(broken.body.products).toHaveLength(0)
  })

  it('returns product details and 404 for an unknown id', async () => {
    const { user } = await createUser({ isAdmin: true })
    const [first] = await seedProducts(user)
    if (!first) throw new Error('no seeded products')
    const ok = await api().get(`/api/products/${first._id.toString()}`)
    expect(ok.status).toBe(200)
    expect(ok.body.name).toBe(first.name)

    const missing = await api().get('/api/products/507f1f77bcf86cd799439011')
    expect(missing.status).toBe(404)
  })

  it('returns the top 3 rated products', async () => {
    const { user } = await createUser({ isAdmin: true })
    await seedProducts(user)
    const res = await api().get('/api/products/top')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(3)
    expect(res.body[0].rating).toBeGreaterThanOrEqual(res.body[1].rating)
  })

  it('lets an admin create, update and delete a product', async () => {
    const { token } = await createUser({ isAdmin: true })
    const created = await api().post('/api/products').set(auth(token))
    expect(created.status).toBe(201)

    const id = created.body._id
    const updated = await api().put(`/api/products/${id}`).set(auth(token)).send({
      name: 'Edited',
      price: 10,
      description: 'd',
      image: '/x.jpg',
      brand: 'b',
      category: 'c',
      countInStock: 3,
    })
    expect(updated.status).toBe(200)
    expect(updated.body).toMatchObject({ name: 'Edited', price: 10, countInStock: 3 })

    const deleted = await api().delete(`/api/products/${id}`).set(auth(token))
    expect(deleted.status).toBe(200)
    expect((await api().get(`/api/products/${id}`)).status).toBe(404)
  })

  it('blocks non-admins from creating products', async () => {
    const { token } = await createUser()
    expect((await api().post('/api/products').set(auth(token))).status).toBe(401)
  })

  it('adds a review once per user and updates the rating', async () => {
    const admin = await createUser({ isAdmin: true })
    const [product] = await seedProducts(admin.user)
    if (!product) throw new Error('no seeded products')
    const { token } = await createUser()

    const first = await api()
      .post(`/api/products/${product._id.toString()}/reviews`)
      .set(auth(token))
      .send({ rating: 4, comment: 'Good' })
    expect(first.status).toBe(201)

    const again = await api()
      .post(`/api/products/${product._id.toString()}/reviews`)
      .set(auth(token))
      .send({ rating: 5, comment: 'Again' })
    expect(again.status).toBe(400)

    const res = await api().get(`/api/products/${product._id.toString()}`)
    expect(res.body.numReviews).toBe(1)
    expect(res.body.rating).toBe(4)
  })
})
