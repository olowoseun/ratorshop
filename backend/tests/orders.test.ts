import { describe, expect, it } from 'vitest'
import { api, auth, createUser, seedProducts } from './helpers.js'

async function placeOrder() {
  const admin = await createUser({ isAdmin: true })
  const [product] = await seedProducts(admin.user)
  if (!product) throw new Error('no seeded products')
  const shopper = await createUser()
  const body = {
    orderItems: [
      {
        name: product.name,
        qty: 2,
        image: product.image,
        price: product.price,
        product: product._id,
      },
    ],
    shippingAddress: { address: '1 Main St', city: 'Lagos', postalCode: '100001', country: 'NG' },
    paymentMethod: 'PayPal',
    itemsPrice: '179.98',
    shippingPrice: '50.00',
    taxPrice: '9.00',
    totalPrice: '238.98',
  }
  const res = await api().post('/api/orders').set(auth(shopper.token)).send(body)
  return { res, admin, shopper }
}

describe('orders API', () => {
  it('creates an order and stores the prices as numbers, including itemsPrice', async () => {
    const { res } = await placeOrder()
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({
      itemsPrice: 179.98,
      shippingPrice: 50,
      taxPrice: 9,
      totalPrice: 238.98,
      isPaid: false,
    })
  })

  it('rejects an order with no items', async () => {
    const { token } = await createUser()
    const res = await api().post('/api/orders').set(auth(token)).send({ orderItems: [] })
    expect(res.status).toBe(400)

    // Leaving orderItems out used to create an empty order
    const missing = await api().post('/api/orders').set(auth(token)).send({ totalPrice: 0 })
    expect(missing.status).toBe(400)
    expect(missing.body.message).toBe('No order items.')
  })

  it('returns order details with the populated user', async () => {
    const { res, shopper } = await placeOrder()
    const details = await api().get(`/api/orders/${res.body._id}`).set(auth(shopper.token))
    expect(details.status).toBe(200)
    expect(details.body.user).toMatchObject({ name: 'Shopper', email: 'shopper@test.dev' })
  })

  it('marks an order as paid', async () => {
    const { res, shopper } = await placeOrder()
    const paid = await api()
      .put(`/api/orders/${res.body._id}/pay`)
      .set(auth(shopper.token))
      .send({
        id: 'PAY-1',
        status: 'COMPLETED',
        update_time: 'now',
        payer: { email_address: 'p@test.dev' },
      })
    expect(paid.status).toBe(200)
    expect(paid.body.isPaid).toBe(true)
    expect(paid.body.paymentResult).toMatchObject({ id: 'PAY-1', status: 'COMPLETED' })
  })

  it('lets only admins mark an order as delivered and list all orders', async () => {
    const { res, admin, shopper } = await placeOrder()
    expect(
      (await api().put(`/api/orders/${res.body._id}/deliver`).set(auth(shopper.token))).status
    ).toBe(401)
    expect((await api().get('/api/orders').set(auth(shopper.token))).status).toBe(401)

    const delivered = await api().put(`/api/orders/${res.body._id}/deliver`).set(auth(admin.token))
    expect(delivered.status).toBe(200)
    expect(delivered.body.isDelivered).toBe(true)

    const all = await api().get('/api/orders').set(auth(admin.token))
    expect(all.body).toHaveLength(1)
  })

  it("lists the signed-in user's orders", async () => {
    const { shopper } = await placeOrder()
    const res = await api().get('/api/orders/myorders').set(auth(shopper.token))
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
  })
})
