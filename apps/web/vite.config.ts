import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const target = loadEnv(mode, process.cwd(), 'VITE_API_URL').VITE_API_URL || 'http://localhost:10000'
  return {
    plugins: [tailwindcss()],
    server: {
      headers: { 'Referrer-Policy': 'no-referrer-when-downgrade' },
      proxy: { '/api': { target, changeOrigin: true } },
    },
  }
})
