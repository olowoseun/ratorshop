import { describe, expect, it } from 'vitest'
import type { Types } from 'mongoose'

import Product from '../models/product.js'
import { api, auth, createUser, seedProducts } from './helpers.js'

/** A small catalogue with known categories, brands, prices, ratings and stock */
async function seedCatalogue(owner: { _id: Types.ObjectId }) {
  const item = (
    name: string,
    category: string,
    brand: string,
    price: number,
    rating: number,
    countInStock: number
  ) => ({
    name,
    category,
    brand,
    price,
    rating,
    countInStock,
    user: owner._id,
    image: '/images/sample.jpg',
    description: name,
  })
  // Inserted one at a time so createdAt follows this order
  const items = [
    item('Pro Headphones', 'Electronics', 'Sony', 199, 4.5, 3),
    item('Basic Mouse', 'Electronics', 'Logitech', 19, 3, 0),
    item('Cookbook', 'Books', 'Penguin', 25, 4, 8),
    item('Novel', 'Books', 'Penguin', 12, 5, 2),
    item('Yoga Mat', 'Sports', 'Nike', 40, 3.5, 6),
  ]
  for (const product of items) await Product.create(product)
}

const names = (body: { products: { name: string }[] }) => body.products.map((p) => p.name)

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

  describe('filters and sorting', () => {
    const list = async (query: Record<string, string | string[]>) => {
      const res = await api().get('/api/products').query(query)
      expect(res.status).toBe(200)
      return res.body as { products: { name: string }[]; count: number; pages: number }
    }

    it('filters by one or more categories and brands', async () => {
      await seedCatalogue((await createUser({ isAdmin: true })).user)
      expect(names(await list({ category: 'Books' }))).toEqual(['Cookbook', 'Novel'])
      expect(names(await list({ category: ['Books', 'Sports'] }))).toEqual([
        'Cookbook',
        'Novel',
        'Yoga Mat',
      ])
      expect(names(await list({ brand: ['Sony', 'Nike'] }))).toEqual(['Pro Headphones', 'Yoga Mat'])
      expect(names(await list({ category: 'Books', brand: 'Sony' }))).toEqual([])
    })

    it('filters by price range, rating and stock', async () => {
      await seedCatalogue((await createUser({ isAdmin: true })).user)
      expect(names(await list({ minPrice: '20', maxPrice: '40' }))).toEqual([
        'Cookbook',
        'Yoga Mat',
      ])
      expect(names(await list({ maxPrice: '19' }))).toEqual(['Basic Mouse', 'Novel'])
      expect(names(await list({ rating: '4.5' }))).toEqual(['Pro Headphones', 'Novel'])
      expect(names(await list({ inStock: 'true', category: 'Electronics' }))).toEqual([
        'Pro Headphones',
      ])
    })

    it('combines filters with the keyword', async () => {
      await seedCatalogue((await createUser({ isAdmin: true })).user)
      expect(names(await list({ keyword: 'o', category: 'Books', maxPrice: '20' }))).toEqual([
        'Novel',
      ])
    })

    it('sorts by price, rating and newest, and keeps insertion order by default', async () => {
      await seedCatalogue((await createUser({ isAdmin: true })).user)
      expect(names(await list({}))).toEqual([
        'Pro Headphones',
        'Basic Mouse',
        'Cookbook',
        'Novel',
        'Yoga Mat',
      ])
      expect(names(await list({ sort: 'price_asc' }))).toEqual([
        'Novel',
        'Basic Mouse',
        'Cookbook',
        'Yoga Mat',
        'Pro Headphones',
      ])
      expect(names(await list({ sort: 'price_desc' }))[0]).toBe('Pro Headphones')
      expect(names(await list({ sort: 'rating' }))).toEqual([
        'Novel',
        'Pro Headphones',
        'Cookbook',
        'Yoga Mat',
        'Basic Mouse',
      ])
      expect(names(await list({ sort: 'newest' }))).toEqual([
        'Yoga Mat',
        'Novel',
        'Cookbook',
        'Basic Mouse',
        'Pro Headphones',
      ])
    })

    it('counts and paginates the filtered products, not all of them', async () => {
      const { user } = await createUser({ isAdmin: true })
      await seedCatalogue(user)
      await Product.insertMany(
        Array.from({ length: 11 }, (_, i) => ({
          name: `Paperback ${String(i + 1).padStart(2, '0')}`,
          category: 'Books',
          brand: 'Penguin',
          price: 5,
          user: user._id,
          image: '/images/sample.jpg',
          description: 'A book',
        }))
      )
      const first = await list({ category: 'Books' })
      expect(first.count).toBe(13)
      expect(first.pages).toBe(2)
      expect(first.products).toHaveLength(10)
      const second = await list({ category: 'Books', page: '2' })
      expect(second.products).toHaveLength(3)
      // Every product appears exactly once across the two pages
      expect(new Set([...names(first), ...names(second)]).size).toBe(13)
    })

    it('answers 400 with a clear message for invalid parameters', async () => {
      const res = await api().get('/api/products').query({ minPrice: '50', maxPrice: '10' })
      expect(res.status).toBe(400)
      expect(res.body.message).toBe('minPrice must not be more than maxPrice')

      const injected = await api().get('/api/products?brand[$ne]=x')
      expect(injected.status).toBe(400)
      expect(injected.body.message).toBe('brand must be text')
    })

    it('lists every filter option with its count', async () => {
      const empty = await api().get('/api/products/filters')
      expect(empty.body).toEqual({
        categories: [],
        brands: [],
        ratings: [
          { value: 4, count: 0 },
          { value: 3, count: 0 },
          { value: 2, count: 0 },
        ],
        anyRating: 0,
        inStock: 0,
        price: { min: 0, max: 0 },
      })

      await seedCatalogue((await createUser({ isAdmin: true })).user)
      const res = await api().get('/api/products/filters')
      expect(res.status).toBe(200)
      expect(res.body).toEqual({
        categories: [
          { value: 'Books', count: 2 },
          { value: 'Electronics', count: 2 },
          { value: 'Sports', count: 1 },
        ],
        brands: [
          { value: 'Logitech', count: 1 },
          { value: 'Nike', count: 1 },
          { value: 'Penguin', count: 2 },
          { value: 'Sony', count: 1 },
        ],
        ratings: [
          { value: 4, count: 3 },
          { value: 3, count: 5 },
          { value: 2, count: 5 },
        ],
        anyRating: 5,
        inStock: 4,
        price: { min: 12, max: 199 },
      })
    })

    it("counts each option within the other filters, ignoring the option's own group", async () => {
      await seedCatalogue((await createUser({ isAdmin: true })).user)

      // With Books ticked, the other categories still count as if ticked too (they'd be added),
      // but brands, ratings and stock count only books
      const books = await api().get('/api/products/filters').query({ category: 'Books' })
      expect(books.body).toMatchObject({
        categories: [
          { value: 'Books', count: 2 },
          { value: 'Electronics', count: 2 },
          { value: 'Sports', count: 1 },
        ],
        brands: [
          { value: 'Logitech', count: 0 },
          { value: 'Nike', count: 0 },
          { value: 'Penguin', count: 2 },
          { value: 'Sony', count: 0 },
        ],
        ratings: [
          { value: 4, count: 2 },
          { value: 3, count: 2 },
          { value: 2, count: 2 },
        ],
        anyRating: 2,
        inStock: 2,
      })

      // In stock only hides the out-of-stock Logitech mouse from the brand counts, but the
      // in-stock count itself ignores that switch (it counts Sony's products in stock)
      const sony = await api()
        .get('/api/products/filters')
        .query({ brand: 'Sony', inStock: 'true', keyword: 'pro' })
      expect(sony.body).toMatchObject({
        categories: [
          { value: 'Books', count: 0 },
          { value: 'Electronics', count: 1 },
          { value: 'Sports', count: 0 },
        ],
        brands: [
          { value: 'Logitech', count: 0 },
          { value: 'Nike', count: 0 },
          { value: 'Penguin', count: 0 },
          { value: 'Sony', count: 1 },
        ],
        inStock: 1,
      })

      // The counts match what the list would show after choosing the option
      const list = await api().get('/api/products').query({ category: 'Books', brand: 'Penguin' })
      expect(list.body.count).toBe(2)
    })

    it('rejects invalid filter option queries like the list does', async () => {
      const res = await api().get('/api/products/filters').query({ rating: '9' })
      expect(res.status).toBe(400)
      expect(res.body.message).toBe('rating must be a number, 1 to 5')
    })
  })
})
