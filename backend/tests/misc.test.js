import { describe, expect, it } from 'vitest'
import { api } from './helpers.js'

describe('misc routes', () => {
  it('rejects non-image uploads with an error message', async () => {
    const res = await api()
      .post('/api/uploads')
      .attach('image', Buffer.from('not an image'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
    expect(res.status).toBe(500)
    expect(res.body.message).toBe('Images only')
  })

  it('returns 404 JSON for unknown API routes', async () => {
    const res = await api().get('/api/nope')
    expect(res.status).toBe(404)
    expect(res.body.message).toMatch(/Not found/)
  })

  it('serves the PayPal client id', async () => {
    process.env.PAYPAL_CLIENT_ID = 'sandbox-id'
    const res = await api().get('/api/config/paypal')
    expect(res.text).toBe('sandbox-id')
  })
})
