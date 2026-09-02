import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API runs as a separate local process (server/index.js). Proxying it keeps
// the browser on one origin, so there is no CORS handshake and no hardcoded port
// in the client.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: `http://localhost:${process.env.API_PORT || 8787}`,
        changeOrigin: true
      }
    }
  }
})
