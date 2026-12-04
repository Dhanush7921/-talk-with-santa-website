import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://<user>.github.io/-talk-with-santa-website/
// Override with BASE_PATH=/ for a custom domain or local root preview.
const base = process.env.BASE_PATH ?? '/-talk-with-santa-website/'

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('@react-three')) return 'r3f'
          if (id.includes('gsap')) return 'gsap'
        },
      },
    },
  },
})
