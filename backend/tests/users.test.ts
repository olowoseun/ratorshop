import { describe, expect, it } from 'vitest'
import { api, auth, createUser, PASSWORD } from './helpers.js'

describe('users API', () => {
  it('registers a user and returns a token', async () => {
    const res = await api()
      .post('/api/users')
      .send({ name: 'New', email: 'new@test.dev', password: PASSWORD })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ name: 'New', email: 'new@test.dev', isAdmin: false })
    expect(res.body.token).toEqual(expect.any(String))
  })

  it('rejects registering an existing email', async () => {
    await createUser()
    const res = await api()
      .post('/api/users')
      .send({ name: 'Dup', email: 'shopper@test.dev', password: PASSWORD })
    expect(res.status).toBe(400)
  })

  it('signs in with correct credentials and rejects wrong ones', async () => {
    await createUser()
    const ok = await api()
      .post('/api/users/signin')
      .send({ email: 'shopper@test.dev', password: PASSWORD })
    expect(ok.status).toBe(200)
    expect(ok.body.token).toEqual(expect.any(String))

    const bad = await api()
      .post('/api/users/signin')
      .send({ email: 'shopper@test.dev', password: 'nope' })
    expect(bad.status).toBe(401)
  })

  it('keeps the password valid after a profile update that does not change it', async () => {
    // Guards the pre-save hook (see userModel.test.js)
    const { token } = await createUser()
    const upd = await api().put('/api/users/profile').set(auth(token)).send({ name: 'Renamed' })
    expect(upd.status).toBe(200)
    expect(upd.body.name).toBe('Renamed')

    const signin = await api()
      .post('/api/users/signin')
      .send({ email: 'shopper@test.dev', password: PASSWORD })
    expect(signin.status).toBe(200)
  })

  it('returns the profile for an authenticated user without the password', async () => {
    const { token } = await createUser()
    const res = await api().get('/api/users/profile').set(auth(token))
    expect(res.status).toBe(200)
    expect(res.body.email).toBe('shopper@test.dev')
    expect(res.body.password).toBeUndefined()
  })

  it('requires a token for private routes', async () => {
    const res = await api().get('/api/users/profile')
    expect(res.status).toBe(401)
  })

  it('rejects a valid token whose user has been deleted', async () => {
    const { user, token } = await createUser()
    await user.deleteOne()
    const res = await api().get('/api/users/profile').set(auth(token))
    expect(res.status).toBe(401)
    expect(res.body.message).toMatch(/no longer exists/)
  })

  it('rejects a malformed token', async () => {
    const res = await api().get('/api/users/profile').set(auth('not-a-jwt'))
    expect(res.status).toBe(401)
  })

  it('lets an admin demote another admin', async () => {
    const admin = await createUser({ isAdmin: true })
    const other = await createUser({ isAdmin: true, email: 'other-admin@test.dev' })

    const demoted = await api()
      .put(`/api/users/${other.user._id.toString()}`)
      .set(auth(admin.token))
      .send({ isAdmin: false })
    expect(demoted.status).toBe(200)
    expect(demoted.body.isAdmin).toBe(false)

    const unchanged = await api()
      .put(`/api/users/${admin.user._id.toString()}`)
      .set(auth(admin.token))
      .send({ name: 'Still Admin' })
    expect(unchanged.body).toMatchObject({ name: 'Still Admin', isAdmin: true })
  })

  it('rejects a profile update to an email another user has', async () => {
    await createUser({ isAdmin: true })
    const { token } = await createUser()
    const res = await api()
      .put('/api/users/profile')
      .set(auth(token))
      .send({ email: 'admin@test.dev' })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Email is already in use')

    const same = await api()
      .put('/api/users/profile')
      .set(auth(token))
      .send({ email: 'shopper@test.dev', name: 'Same email' })
    expect(same.status).toBe(200)
  })

  it("rejects an admin edit that gives a user another user's email", async () => {
    const admin = await createUser({ isAdmin: true })
    const { user } = await createUser()
    const res = await api()
      .put(`/api/users/${user._id.toString()}`)
      .set(auth(admin.token))
      .send({ email: 'admin@test.dev' })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Email is already in use')
  })

  it('restricts admin routes to admins', async () => {
    const { token } = await createUser()
    expect((await api().get('/api/users').set(auth(token))).status).toBe(401)

    const admin = await createUser({ isAdmin: true })
    const res = await api().get('/api/users').set(auth(admin.token))
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
  })
})
