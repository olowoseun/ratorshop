import fs from 'node:fs/promises'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { api, auth, createUser } from './helpers.js'

describe('misc routes', () => {
  it('requires a signed-in admin to upload', async () => {
    const png = Buffer.from('not checked')
    const anonymous = await api()
      .post('/api/uploads')
      .attach('image', png, { filename: 'a.png', contentType: 'image/png' })
    expect(anonymous.status).toBe(401)

    const { token } = await createUser()
    const shopper = await api()
      .post('/api/uploads')
      .set(auth(token))
      .attach('image', png, { filename: 'a.png', contentType: 'image/png' })
    expect(shopper.status).toBe(401)
    expect(shopper.body.message).toBe('Not authorised as an admin')
  })

  it('rejects non-image uploads with a 400 and an error message', async () => {
    const { token } = await createUser({ isAdmin: true })
    const res = await api()
      .post('/api/uploads')
      .set(auth(token))
      .attach('image', Buffer.from('not an image'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Images only')
  })

  it('stores an image upload and returns its path', async () => {
    // Smallest valid PNG (1x1 transparent pixel)
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
      'base64'
    )
    const { token } = await createUser({ isAdmin: true })
    const res = await api()
      .post('/api/uploads')
      .set(auth(token))
      .attach('image', png, { filename: 'pixel.png', contentType: 'image/png' })
    expect(res.status).toBe(200)
    expect(res.text).toMatch(/^uploads[\\/]image-\d+\.png$/)

    const stored = path.resolve(res.text)
    try {
      expect((await fs.readFile(stored)).equals(png)).toBe(true)
    } finally {
      await fs.rm(stored, { force: true })
    }
  })

  it('responds 400 when no image is attached', async () => {
    const { token } = await createUser({ isAdmin: true })
    const res = await api().post('/api/uploads').set(auth(token))
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('No image uploaded')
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
