import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // API en local (yarn dev) : port 3000 ; via docker compose : API_URL=http://localhost:3001
      '/api': process.env.API_URL || 'http://localhost:3000',
    },
  },
})
