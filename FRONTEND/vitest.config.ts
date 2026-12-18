import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

/** Pruebas unitarias de funciones puras (src/**\/*.test.ts). Las E2E van con Playwright. */
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      include: ['src/**/*.test.ts'],
      environment: 'node',
    },
  })
);
