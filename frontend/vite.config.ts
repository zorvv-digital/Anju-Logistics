import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    env: { TZ: 'Asia/Kolkata', DEBUG_PRINT_LIMIT: '0' },
    testTimeout: 30000, // long forms are typed key by key, which is slow on a busy computer
  },
})
