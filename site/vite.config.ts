import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Built as static files into ../v2 and served from the repo root, so every
// path is relative and the report's assets are referenced from ../ (img/,
// media/, figures, pitch video), never copied.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: '../v2',
    emptyOutDir: true,
  },
})
