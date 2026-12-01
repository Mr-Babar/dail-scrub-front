import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Fixed port so it never collides with other local projects (Mail Platform uses 5173).
  // Must match CORS_ALLOWED_ORIGINS in dail-scrub-back/.env
  server: { port: 5174, strictPort: true },
})
