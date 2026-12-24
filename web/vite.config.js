import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://localhost:10000',
      '/jobs': 'http://localhost:10000',
      '/applications': 'http://localhost:10000',
      '/mentors': 'http://localhost:10000',
      '/startups': 'http://localhost:10000',
      '/uploads': 'http://localhost:10000',
      '/ai': 'http://localhost:10000'
    }
  }
})
