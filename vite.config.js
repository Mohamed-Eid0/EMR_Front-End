import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // No source maps in the production bundle: they hand a reader the original
    // sources of an application that handles patient data.
    sourcemap: false,
    // Vendor libs change far less often than app code — splitting them keeps
    // the big chunk cached across deploys.
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'data-vendor': ['axios', '@tanstack/react-query', 'zustand'],
          'form-vendor': ['react-hook-form', 'zod', '@hookform/resolvers'],
          'i18n-vendor': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
        },
      },
    },
  },
  server: {
    port: 5173,
    // Same-origin dev mode (the default: .env ships VITE_API_BASE_URL empty).
    // The SPA calls /api/v1/... on :5173 and Vite forwards it to Django, so the
    // browser sees ONE origin — exactly the production topology. No CORS, and
    // the auth cookies behave locally the way they will in prod, which is the
    // whole point: a cookie bug should show up here, not after deploy.
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: false },
    },
  },
})
