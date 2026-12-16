import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The 3D hero (three.js) is its own lazy-loaded chunk of about 930 kB (250 kB gzipped)
    chunkSizeWarningLimit: 1000,
  },
})
