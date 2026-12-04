import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['backend/tests/**/*.test.{js,ts}'],
    environment: 'node',
    setupFiles: ['backend/tests/setup.js'],
    // Starting an in-memory MongoDB can take a while on first run (binary download)
    hookTimeout: 120000,
    testTimeout: 20000,
  },
})
