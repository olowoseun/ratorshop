import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // The backend reads PORT from the root .env; proxy to the same port
  const rootEnv = loadEnv(mode, path.resolve(import.meta.dirname, '..'), '')
  const backend = `http://127.0.0.1:${rootEnv.PORT || 5000}`

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // Shared API types (see tsconfig.json paths)
      alias: {
        '@api': path.resolve(import.meta.dirname, '../backend/types/api.ts'),
        '@': path.resolve(import.meta.dirname, 'src'),
      },
    },
    server: {
      port: 3000,
      proxy: {
        '/api': backend,
        '/uploads': backend,
      },
    },
    build: {
      // Express serves frontend/build in production (backend/app.js)
      outDir: 'build',
    },
  }
})
