import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas E2E de CEIS HUB contra el backend real.
 *
 * `npm run test:e2e` levanta:
 *  1. El backend en :8191 sobre una BD propia (<DB_NAME>_E2E), recreada en cada
 *     arranque con migraciones, seeders y los datos demo (BACKEND/scripts/e2e.js).
 *     Requiere PostgreSQL accesible con las credenciales de BACKEND/.env.
 *  2. El build de producción servido con `vite preview` en :5183, con el proxy
 *     /api apuntando a ese backend. Se usa el build y no `vite dev` porque el dev
 *     server recarga la página al descubrir dependencias en el primer acceso, y
 *     eso borra foco y scroll en mitad de una prueba.
 *
 * Nunca se reutiliza un servidor ya levantado: podría ser de otro código u otra BD.
 *
 * Las cuentas demo (superadmin@, tutor.sidca@…) usan la contraseña Secreta123.
 */
const BACKEND_PORT = 8191;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Backend, BD y navegadores comparten máquina: con más, las pruebas agotan el tiempo
  workers: process.env.CI ? 2 : 3,
  reporter: 'list',
  timeout: 20_000,

  use: {
    baseURL: 'http://localhost:5183',
    trace: 'on-first-retry',
  },

  webServer: [
    {
      command: 'node ../BACKEND/scripts/e2e.js',
      url: `http://localhost:${BACKEND_PORT}/api/health`,
      reuseExistingServer: false,
      timeout: 90_000,
      env: { E2E_PORT: String(BACKEND_PORT) },
    },
    {
      command: 'npm run build && npx vite preview --port 5183 --strictPort',
      url: 'http://localhost:5183',
      reuseExistingServer: false,
      timeout: 120_000,
      env: { VITE_BACKEND_PORT: String(BACKEND_PORT) },
    },
  ],

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
