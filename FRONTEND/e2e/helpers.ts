import type { Page } from '@playwright/test';

/** Contraseña de las cuentas demo que siembra BACKEND/scripts/e2e.js. */
export const E2E_PASSWORD = 'Secreta123';

export async function loginAs(page: Page, email: string) {
  await page.goto('/login');
  await page.fill('input[name="email"]', email);
  await page.fill('input[type="password"]', E2E_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.includes('/login'));
}

/** Id real de un semillero a partir de su slug (los ids los asigna la BD). */
export async function seedbedId(page: Page, slug: string): Promise<string> {
  const response = await page.request.get(`/api/seedbeds/${slug}`);
  const body = (await response.json()) as { id: string };
  return body.id;
}
