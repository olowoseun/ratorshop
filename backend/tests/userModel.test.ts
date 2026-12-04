import { describe, expect, it } from 'vitest'
import User from '../models/user.js'

describe('User model', () => {
  it('hashes the password on create', async () => {
    const user = await User.create({ name: 'A', email: 'a@test.dev', password: 'secret123' })
    expect(user.password).not.toBe('secret123')
    expect(await user.matchPassword('secret123')).toBe(true)
  })

  it('does not re-hash the stored hash when other fields change', async () => {
    // Regression: the pre-save hook called next() without returning, so the save went
    // ahead and the hook then hashed the existing hash in the background (bcrypt takes
    // ~100ms). The next save of the same document persisted that double hash.
    const user = await User.create({ name: 'A', email: 'a@test.dev', password: 'secret123' })
    user.name = 'B'
    await user.save()
    await new Promise((resolve) => setTimeout(resolve, 500))
    user.name = 'C'
    await user.save()

    const fresh = await User.findById(user._id)
    if (!fresh) throw new Error('user was not saved')
    expect(await fresh.matchPassword('secret123')).toBe(true)
  })
})
