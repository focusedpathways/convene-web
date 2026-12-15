import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // The address the site is served from. A GitHub Pages project site lives under /<repo>/, so the
  // Pages build sets VITE_BASE; everywhere else it is the root.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  server: {
    // Requests to /api are forwarded to Django, so no CORS setup is needed in development.
    proxy: {
      '/api': { target: process.env.API_PROXY_TARGET ?? 'http://localhost:8001' },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})
