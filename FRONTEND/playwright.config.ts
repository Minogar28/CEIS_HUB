import { defineConfig, devices } from '@playwright/test';

/**
 * Configuración de Playwright para las pruebas E2E de CEIS HUB.
 * `npm run test:e2e` levanta el servidor de Vite automáticamente contra la
 * capa mock (VITE_USE_MOCKS=true), así las pruebas corren igual en un clon
 * nuevo del repo o en CI, sin depender de que exista un .env local.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  timeout: 20_000,

  use: {
    baseURL: 'http://localhost:5183',
    trace: 'on-first-retry',
  },

  webServer: {
    command: 'npm run dev -- --port 5183 --strictPort',
    url: 'http://localhost:5183',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    env: {
      VITE_USE_MOCKS: 'true',
    },
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
