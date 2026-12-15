import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The client imports plant types and logic from ../shared.
    fs: { allow: ['..'] },
    // The plant server (server/) runs on port 3001.
    proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: true } },
  },
})
