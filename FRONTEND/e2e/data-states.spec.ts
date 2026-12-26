import { test, expect, type Page } from '@playwright/test';
import { loginAs } from './helpers';

const SUPERADMIN = 'superadmin@unicartagena.edu.co';

/** Hace fallar una petición hasta que se llame a la función devuelta. */
async function breakApi(page: Page, url: RegExp) {
  let broken = true;
  await page.route(url, async (route) => {
    if (broken) await route.fulfill({ status: 500, json: { message: 'Fallo simulado del servidor' } });
    else await route.continue();
  });
  return () => {
    broken = false;
  };
}

test.describe('Estados del panel', () => {
  test('una tabla distingue el fallo del servidor y permite reintentar', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    const fix = await breakApi(page, /\/api\/users\?/);
    await page.goto('/admin/seguridad/usuarios');
    const main = page.locator('#main-content');
    await expect(main.getByText('Fallo simulado del servidor')).toBeVisible();
    await expect(main.getByText(/sin usuarios|aún no hay|coincide/i)).toHaveCount(0);
    fix();
    await main.getByRole('button', { name: 'Reintentar' }).click();
    await expect(main.getByRole('cell', { name: /superadmin@/ })).toBeVisible();
  });

  test('el inicio del panel no confunde un fallo con una cuenta sin módulos', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    const fix = await breakApi(page, /\/api\/dashboard\/stats/);
    await page.goto('/admin');
    const main = page.locator('#main-content');
    await expect(main.getByText('Fallo simulado del servidor')).toBeVisible();
    await expect(main.getByText('Tu cuenta aún no administra módulos')).toHaveCount(0);
    fix();
    await main.getByRole('button', { name: 'Reintentar' }).click();
    await expect(main.getByRole('link', { name: /Revisar postulaciones|postulaciones/i }).first()).toBeVisible();
  });

  test('una búsqueda sin resultados ofrece limpiar los filtros', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    await page.goto('/admin/seguridad/usuarios');
    const main = page.locator('#main-content');
    await main.getByLabel('Buscar', { exact: true }).fill('zzzz-nadie');
    await expect(main.getByText('Ningún registro coincide')).toBeVisible();
    await main.getByRole('button', { name: 'Limpiar filtros' }).click();
    await expect(main.getByRole('cell', { name: /superadmin@/ })).toBeVisible();
    await expect(main.getByLabel('Buscar', { exact: true })).toHaveValue('');
  });

  test('las columnas ordenables anuncian el orden', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    await page.goto('/admin/seguridad/usuarios');
    const header = page.getByRole('columnheader', { name: 'Usuario' });
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    await header.getByRole('button').click();
    await expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  test('un periodo se abre solo con el teclado', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    await page.goto('/admin/ceis/junta-directiva');
    await page.getByRole('link', { name: '2025-2026' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Periodo 2025-2026' })).toBeVisible();
  });
});

test.describe('Fricción en el sitio público', () => {
  test('el carrusel no anida botones dentro de enlaces y sus controles se pueden tocar', async ({ page }) => {
    await page.goto('/');
    const carousel = page.getByRole('region', { name: /Bienvenida/ });
    await expect(carousel.getByRole('button', { name: 'Siguiente diapositiva' })).toBeVisible();
    await expect(page.locator('a button, button a')).toHaveCount(0);
    for (const name of ['Diapositiva anterior', 'Siguiente diapositiva']) {
      const box = (await carousel.getByRole('button', { name }).boundingBox())!;
      expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(40);
    }
    const dot = (await carousel.getByRole('button', { name: 'Ir a la diapositiva 2' }).boundingBox())!;
    expect(Math.min(dot.width, dot.height)).toBeGreaterThanOrEqual(24);
  });

  test('el cursor con el nombre y la luz siguen al mouse sobre las tarjetas', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    for (const [path, card] of [
      ['/', page.locator('main ol .spotlight-card').first()],
      ['/admin', page.locator('main .spotlight-card').first()],
    ] as const) {
      await page.goto(path);
      await card.scrollIntoViewIfNeeded();
      const box = (await card.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
      const cursor = page.locator('.user-cursor');
      await expect(cursor).toHaveAttribute('data-visible', 'true');
      await expect(cursor).toHaveCSS('opacity', '1');
      await expect(cursor).not.toHaveText('Tú');
      await expect.poll(() => card.locator('.spotlight-card__light').evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.05);
    }
  });

});
