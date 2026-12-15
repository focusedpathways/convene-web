import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Link previews (WhatsApp, iMessage, LinkedIn, Facebook, X) need the full web address of the
// preview picture, and they read index.html without running any JavaScript. So the build swaps
// the placeholder __SITE_URL__ in index.html for the real address of the site (no trailing slash).
const fillSiteUrl = {
  name: 'fill-site-url',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', process.env.VITE_SITE_URL ?? ''),
}

export default defineConfig({
  // The address the site is served from. A GitHub Pages project site lives under /<repo>/, so the
  // Pages build sets VITE_BASE; everywhere else it is the root.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), fillSiteUrl],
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
