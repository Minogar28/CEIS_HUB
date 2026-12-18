import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

const TABLES = [
  '/admin/seguridad/usuarios',
  '/admin/seguridad/roles',
  '/admin/ceis/junta-directiva',
  '/admin/semilleros',
  '/admin/semilleros/postulaciones',
  '/admin/noticias',
  '/admin/eventos',
  '/admin/contacto',
  '/admin/pensum',
  '/admin/auditoria',
];

test.describe('Tablas del panel', () => {
  test('todas tienen paginación abajo y ningún desplegable suelto arriba', async ({ page }) => {
    test.setTimeout(60_000);
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    for (const path of TABLES) {
      await page.goto(path);
      const table = page.locator('#main-content table');
      await expect(table, path).toBeVisible();
      const pagination = page.locator('#main-content').getByRole('navigation', { name: 'Paginación' });
      await expect(pagination, path).toBeVisible();
      // Se reintenta: al llegar los datos la tabla cambia de alto
      await expect(async () => {
        const [tableBox, paginationBox] = [await table.boundingBox(), await pagination.boundingBox()];
        expect(paginationBox!.y, path).toBeGreaterThanOrEqual(tableBox!.y + tableBox!.height - 1);
      }).toPass({ timeout: 5000 });
      await expect(page.locator('#main-content select'), path).toHaveCount(0);
      expect(await page.getByRole('button', { name: /^Filtros/ }).count(), path).toBeLessThanOrEqual(1);
    }
  });

  test('el icono de filtros abre los filtros, cuenta los aplicados y los limpia', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/noticias');
    const rows = page.locator('tbody tr');
    await expect(rows.first()).toBeVisible();
    // Mientras carga la tabla el conteo es 0
    const count = page.getByText(/registros? · página/);
    await expect(count).not.toHaveText(/^0 /);
    const total = parseInt((await count.textContent())!, 10);

    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    await page.getByLabel('Categoría').selectOption('Convocatorias');
    await expect(page.getByRole('button', { name: 'Filtros (1 aplicados)' })).toBeVisible();
    await expect.poll(async () => parseInt((await count.textContent())!, 10)).toBeLessThan(total);

    await page.getByRole('button', { name: 'Limpiar filtros' }).click();
    // Otra prueba puede publicar una noticia entretanto
    await expect.poll(async () => parseInt((await count.textContent())!, 10)).toBeGreaterThanOrEqual(total);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('group', { name: 'Filtros' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Filtros', exact: true })).toBeFocused();
  });

  test('el panel de filtros no queda recortado en una tabla vacía', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/eventos');
    await page.getByLabel('Buscar', { exact: true }).fill('no existe este evento');
    await expect(page.getByText('0 registros')).toBeVisible();
    await page.getByRole('button', { name: /^Filtros/ }).click();
    await page.getByRole('group', { name: 'Filtros' }).getByRole('button').last().scrollIntoViewIfNeeded();
    const topmost = await page.getByLabel('Estado').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === el;
    });
    expect(topmost).toBe(true);
  });
});
