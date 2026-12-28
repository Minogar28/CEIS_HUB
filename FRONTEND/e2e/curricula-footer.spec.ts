import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Pensum con varias versiones', () => {
  test('el pensum público carga desde la API', async ({ page }) => {
    await page.goto('/pensum');
    await expect(page.getByText(/Cálculo/i).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Semestre 1', exact: true })).toBeVisible();
  });

  test('un pensum nuevo creado a mano aparece como otra versión vigente', async ({ page }) => {
    const code = `E2E-${Date.now().toString().slice(-6)}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/pensum');
    await page.getByRole('button', { name: 'Nuevo pensum' }).click();

    let dialog = page.getByRole('dialog');
    await dialog.getByLabel('Nombre').fill(`Pensum ${code}`);
    await dialog.getByLabel('Código').fill(code);
    await dialog.getByLabel('Año de creación').fill('2015');
    await dialog.getByLabel('Jornada').selectOption('night');
    await dialog.getByRole('button', { name: 'Crear pensum' }).click();
    await expect(page).toHaveURL(/\/admin\/pensum\/\d+/);
    await expect(page.getByRole('heading', { name: `Pensum ${code}` })).toBeVisible();

    await page.getByRole('button', { name: 'Asignatura', exact: true }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByLabel('Código').fill('E2E101');
    await dialog.getByLabel('Nombre').fill('Fundamentos E2E');
    await dialog.getByLabel('Área').selectOption({ label: 'Matemáticas y Ciencias Básicas' });
    await dialog.getByRole('button', { name: 'Añadir asignatura' }).click();
    await expect(page.getByText('Asignatura añadida')).toBeVisible();

    await page.goto(`/pensum?pensum=${code}`);
    // El pensum elegido se resume arriba, con su año de creación y jornada
    await expect(page.getByText(`${code} · Creado en 2015 · Jornada nocturna`)).toBeVisible();
    await page.getByRole('button', { name: 'Filtros' }).click();
    await expect(page.getByRole('radio', { name: new RegExp(`Pensum ${code}`) })).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByText('Fundamentos E2E')).toBeVisible();
  });

  test('el modal de importación ofrece la plantilla y exige un archivo', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    const list = await (await page.request.get('/api/curricula')).json();
    await page.goto(`/admin/pensum/${list[0].id}`);
    await page.getByRole('button', { name: 'Importar Excel' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('button', { name: 'Plantilla vacía' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Importar', exact: true })).toBeDisabled();
  });
});

test.describe('Pie de página editable', () => {
  test('el superadministrador cambia un enlace y se ve en el sitio público', async ({ page }) => {
    const label = `Enlace E2E ${Date.now()}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/configuracion?tab=pie');
    const firstLink = page.getByLabel('Texto del enlace').first();
    const original = await firstLink.inputValue();
    await firstLink.fill(label);
    await page.getByRole('button', { name: 'Guardar pie de página' }).click();
    await expect(page.getByText('Pie de página actualizado')).toBeVisible();

    await page.goto('/');
    await expect(page.locator('footer').getByRole('link', { name: label })).toBeVisible();

    // Deja el contenido como estaba para no afectar otras pruebas
    await page.goto('/admin/configuracion?tab=pie');
    await page.getByLabel('Texto del enlace').first().fill(original);
    await page.getByRole('button', { name: 'Guardar pie de página' }).click();
    await expect(page.getByText('Pie de página actualizado')).toBeVisible();
  });

  test('un administrador sin settings.update no ve el editor', async ({ page }) => {
    await loginAs(page, 'admin@unicartagena.edu.co');
    await page.goto('/admin/configuracion?tab=pie');
    await expect(page.getByRole('button', { name: 'Guardar pie de página' })).toHaveCount(0);
  });
});
