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

// `vite preview` (y con él las E2E) usa las mismas cabeceras que nginx en producción:
// si la CSP rompe algo, lo detectan las pruebas
function productionHeaders(): Record<string, string> {
  const conf = fs.readFileSync(path.resolve(__dirname, 'nginx/security-headers.conf'), 'utf-8')
  return Object.fromEntries([...conf.matchAll(/^add_header (\S+) "(.+)" always;$/gm)].map((m) => [m[1], m[2]]))
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    // Una sola copia de React aunque una dependencia la importe por su cuenta
    dedupe: ['react', 'react-dom'],
  },
  // Se empaquetan desde el arranque: si Vite las descubre a mitad de sesión,
  // `react-compiler-runtime` (de React Flow) queda con otra copia de React
  // y falla con "Invalid hook call … useMemoCache"
  optimizeDeps: {
    include: ['@xyflow/react', 'react-compiler-runtime', 'lucide-react', 'motion/react'],
  },
  preview: { headers: productionHeaders() },
  server: {
    // Si 5173 esta ocupado, Vite usa el siguiente libre (5174, ...)
    port: Number(process.env.VITE_PORT) || 5173,
    strictPort: false,
    // ngrok y túneles similares generan subdominios *.ngrok-free.dev / *.ngrok.io
    allowedHosts: ['.ngrok-free.dev', '.ngrok.io', '.ngrok.app'],
    proxy: {
      '/api': {
        target: backendTarget(),
        changeOrigin: true,
      },
    },
  },
})
