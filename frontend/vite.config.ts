import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // "@/..." points at the src folder, so imports don't need long "../../../" paths.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
