import { defineConfig, devices } from '@playwright/test'

const BACKEND_PORT = 5055
const FRONTEND_PORT = 3055

export const SEED_PASSWORD = 'e2e-seed-password'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${FRONTEND_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npx tsx e2e/start-backend.mjs',
      url: `http://127.0.0.1:${BACKEND_PORT}/api/products`,
      env: {
        PORT: String(BACKEND_PORT),
        NODE_ENV: 'test',
        JWT_SECRET: 'e2e-secret',
        SEED_USER_PASSWORD: SEED_PASSWORD,
        PAYPAL_CLIENT_ID: 'sb',
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      // Vite proxies /api to PORT, read from the environment
      command: `npm run dev --prefix frontend -- --port ${FRONTEND_PORT} --strictPort`,
      url: `http://localhost:${FRONTEND_PORT}`,
      env: { PORT: String(BACKEND_PORT) },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
