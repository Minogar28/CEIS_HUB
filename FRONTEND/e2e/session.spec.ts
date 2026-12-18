import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Sesión en cookies', () => {
  test('ningún token queda al alcance de JavaScript', async ({ page, context }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    const cookies = (await context.cookies()).filter((c) => c.name.startsWith('ceis_'));
    expect(cookies.map((c) => c.name).sort()).toEqual(['ceis_access', 'ceis_refresh']);
    for (const cookie of cookies) expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Strict' });
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + document.cookie);
    expect(stored).not.toMatch(/eyJ|token/i);
  });

  test('con el acceso vencido la sesión se renueva sin que se note', async ({ page, context }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await context.clearCookies({ name: 'ceis_access' });
    await page.goto('/admin/seguridad/usuarios');
    await expect(page.locator('tbody tr').first()).toBeVisible();
    expect((await context.cookies()).some((c) => c.name === 'ceis_access')).toBe(true);
  });

  test('sin sesión que renovar vuelve al login', async ({ page, context }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await context.clearCookies();
    await page.goto('/admin/seguridad/usuarios');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText(/Tu sesión terminó/)).toBeVisible();
  });

  test('cerrar sesión la invalida también en el servidor', async ({ page, context }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    const before = await context.cookies();
    const logout = page.waitForResponse((r) => r.url().endsWith('/api/auth/logout'));
    await page.goto('/admin');
    await page.getByRole('button', { name: /cerrar sesión/i }).first().click();
    expect((await logout).status()).toBe(204);
    await context.addCookies(before);
    expect((await page.request.post('/api/auth/refresh')).status()).toBe(401);
  });
});
