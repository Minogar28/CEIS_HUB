import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Junta Directiva por periodos', () => {
  test('la página pública muestra el periodo vigente y sus representantes por semestre', async ({ page }) => {
    await page.goto('/ceis');
    await expect(page.getByRole('heading', { name: /Junta Directiva · Periodo 2025-2026/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Representantes por semestre' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Jornada nocturna' }).getByText('10° semestre')).toBeVisible();
  });

  test('un integrante inactivo no aparece en la página pública', async ({ page }) => {
    const name = `Integrante Inactivo ${Date.now()}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/ceis/junta-directiva');
    await page.getByRole('link', { name: '2025-2026' }).click();
    await page.getByRole('button', { name: 'Agregar integrante' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Nombre completo').fill(name);
    await dialog.getByLabel(/Cargo/).fill('Vocal');
    await dialog.getByLabel(/Correo/).fill(`inactivo.${Date.now()}@unicartagena.edu.co`);
    // Al registrarlo se le crea su cuenta, con el código estudiantil como clave inicial
    await dialog.getByLabel(/Código estudiantil/).fill(String(Date.now()).slice(-10));
    await dialog.getByLabel(/Biograf/).fill('Integrante creado por la prueba E2E de periodos.');
    await dialog.getByRole('switch', { name: 'Activo' }).click();
    await dialog.getByRole('button', { name: 'Agregar integrante' }).click();
    await expect(page.getByRole('cell', { name: new RegExp(name) })).toBeVisible();

    await page.goto('/ceis');
    await expect(page.getByRole('heading', { name: /Junta Directiva · Periodo/ })).toBeVisible();
    await expect(page.getByText(name)).toHaveCount(0);
  });

  test('crear un periodo lleva dentro de él y cada semestre admite cuatro representantes', async ({ page }) => {
    test.setTimeout(60_000);
    const name = `E2E ${Date.now()}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/ceis/mesa-directiva');
    await expect(page).toHaveURL(/junta-directiva$/);

    await page.getByRole('button', { name: 'Nuevo periodo' }).click();
    const period = page.getByRole('dialog');
    await period.getByLabel(/Nombre/).fill(name);
    await period.getByLabel(/Inicio/).fill('2031-02-01');
    await period.getByRole('button', { name: /Crear periodo/ }).click();

    await expect(page.getByRole('heading', { name: `Periodo ${name}` })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Junta Directiva/, level: 2 })).toBeVisible();
    await expect(page.locator('#main-content').getByRole('navigation', { name: 'Paginación' })).toHaveCount(2);

    for (let i = 1; i <= 4; i++) {
      await page.getByRole('button', { name: 'Agregar representante de 1° semestre' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('Jornada').selectOption(i % 2 ? 'day' : 'night');
      await dialog.getByLabel('Nombre completo').fill(`Representante Prueba ${i}`);
      await dialog.getByLabel(/Correo/).fill(`rep${i}.${Date.now()}@unicartagena.edu.co`);
      await dialog.getByLabel(/Código estudiantil/).fill(`0888${i}${String(Date.now()).slice(-5)}`);
      await dialog.getByRole('button', { name: 'Agregar representante' }).click();
      await expect(dialog).toBeHidden();
    }
    await expect(page.getByRole('button', { name: /^Editar a Representante Prueba/ })).toHaveCount(4);
    await expect(page.getByRole('cell', { name: '4 de 4' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Agregar representante de 1° semestre' })).toHaveCount(0);
  });
});
