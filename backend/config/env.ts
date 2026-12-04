// Typed access to environment variables.
// Getters are lazy: a missing required variable throws when it is first read, not on import,
// so code paths (and tests) that never need it keep working.

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} must be set in the root .env file.`)
  }
  return value
}

export const env = {
  get nodeEnv(): string | undefined {
    return process.env.NODE_ENV
  },
  get isProduction(): boolean {
    return process.env.NODE_ENV === 'production'
  },
  get isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development'
  },
  get port(): number {
    return Number(process.env.PORT) || 5000
  },
  get mongoUri(): string {
    return required('MONGO_URI')
  },
  get jwtSecret(): string {
    return required('JWT_SECRET')
  },
  get paypalClientId(): string | undefined {
    return process.env.PAYPAL_CLIENT_ID
  },
}
