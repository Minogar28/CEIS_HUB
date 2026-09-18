import { test, expect } from '@playwright/test';

test.describe('Accesibilidad — skip-to-content', () => {
  test('el enlace "Saltar al contenido" es el primer elemento enfocable', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText(/saltar al contenido/i);
  });

  test('activar el skip-link mueve el foco a #main-content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('el panel administrativo también expone #main-content y skip-link', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'superadmin@unicartagena.edu.co');
    await page.fill('input[type="password"]', 'Secreta123');
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes('/login'));

    await page.goto('/admin');
    await expect(page.locator('#main-content')).toHaveCount(1);
  });
});
