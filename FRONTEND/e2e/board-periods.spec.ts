import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Mesa Directiva por periodos', () => {
  test('la página pública muestra el periodo vigente y sus representantes por semestre', async ({ page }) => {
    await page.goto('/ceis');
    await expect(page.getByRole('heading', { name: /Mesa Directiva · Periodo 2025-2026/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Representantes por semestre' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Jornada nocturna' }).getByText('10° semestre')).toBeVisible();
  });

  test('un integrante inactivo no aparece en la página pública', async ({ page }) => {
    const name = `Integrante Inactivo ${Date.now()}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/ceis/mesa-directiva');
    await page.getByRole('button', { name: 'Nuevo integrante' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Nombre completo').fill(name);
    await dialog.getByLabel(/Cargo/).fill('Vocal');
    await dialog.getByLabel(/Correo/).fill('inactivo.e2e@unicartagena.edu.co');
    await dialog.getByLabel(/Biograf/).fill('Integrante creado por la prueba E2E de periodos.');
    await dialog.getByRole('switch', { name: 'Activo' }).click();
    await dialog.getByRole('button', { name: 'Añadir integrante' }).click();
    await expect(page.getByRole('cell', { name: new RegExp(name) })).toBeVisible();

    await page.goto('/ceis');
    await expect(page.getByRole('heading', { name: /Mesa Directiva · Periodo/ })).toBeVisible();
    await expect(page.getByText(name)).toHaveCount(0);
  });
});
