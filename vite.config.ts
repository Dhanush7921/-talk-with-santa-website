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
  },
})
