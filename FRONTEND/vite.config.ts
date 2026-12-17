import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'

// Puerto real del backend: env VITE_BACKEND_PORT > .backend-port (lo escribe
// el backend al arrancar, porque si 8090 esta ocupado salta al siguiente) > 8090
function backendTarget(): string {
  const envPort = process.env.VITE_BACKEND_PORT
  if (envPort) return `http://localhost:${envPort}`
  try {
    const port = fs
      .readFileSync(path.resolve(__dirname, '../BACKEND/.backend-port'), 'utf-8')
      .trim()
    if (/^\d+$/.test(port)) return `http://localhost:${port}`
  } catch {
    // el backend aun no ha arrancado
  }
  return 'http://localhost:8090'
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Si 5173 esta ocupado, Vite usa el siguiente libre (5174, ...)
    port: Number(process.env.VITE_PORT) || 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: backendTarget(),
        changeOrigin: true,
      },
    },
  },
})
