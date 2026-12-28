import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Catálogos, pensums y canal de WhatsApp', () => {
  test('un área creada en Catálogos se puede elegir en una asignatura', async ({ page }) => {
    const area = `Área E2E ${Date.now().toString().slice(-6)}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/catalogos');
    await expect(page.getByRole('heading', { name: 'Áreas del pensum' })).toBeVisible();
    // Las que trae el demo están en uso: no se pueden borrar
    await expect(page.getByRole('button', { name: 'Eliminar Matemáticas y Ciencias Básicas' })).toBeDisabled();

    await page.getByLabel('Nombre de la nueva área').fill(area);
    await page.getByRole('button', { name: 'Crear' }).click();
    await expect(page.getByText(`"${area}" creada.`)).toBeVisible();
    await expect(page.getByText(area, { exact: true })).toBeVisible();

    const list = await (await page.request.get('/api/curricula')).json();
    await page.goto(`/admin/pensum/${list[0].id}`);
    await page.getByRole('button', { name: 'Asignatura', exact: true }).click();
    await expect(page.getByRole('dialog').getByLabel('Área').locator('option', { hasText: area })).toHaveCount(1);
    await page.keyboard.press('Escape');

    // Sin uso se puede borrar
    await page.goto('/admin/catalogos');
    await page.getByRole('button', { name: `Eliminar ${area}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
    await expect(page.getByText(area, { exact: true })).toHaveCount(0);
  });

  test('el pensum público busca entre las versiones y muestra la elegida', async ({ page }) => {
    const list = (await (await page.request.get('/api/curricula')).json()) as { code: string; name: string }[];
    await page.goto('/pensum');
    // El pensum se elige en el menú de filtros, con su propia búsqueda
    await page.getByRole('button', { name: 'Filtros' }).click();
    const search = page.getByRole('searchbox', { name: 'Buscar pensum' });
    await expect(search).toBeVisible();
    await search.fill('no-existe-zzz');
    await expect(page.getByText(/Ningún pensum coincide/)).toBeVisible();

    const target = list[list.length - 1];
    await search.fill(target.code);
    const option = page.getByRole('radio', { name: new RegExp(target.name) });
    await option.click();
    await expect(option).toHaveAttribute('aria-checked', 'true');
    await expect(page).toHaveURL(new RegExp(`pensum=${encodeURIComponent(target.code)}`));
  });

  test('con el enlace del canal guardado, el sitio muestra "Únete al canal"', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/configuracion?tab=pie');
    const field = page.getByLabel('Canal oficial de WhatsApp');
    await field.fill('https://example.com/no-es-whatsapp');
    await page.getByRole('button', { name: 'Guardar pie de página' }).click();
    await expect(page.getByText(/Pega el enlace del canal/)).toBeVisible();

    await field.fill('https://whatsapp.com/channel/0029VaCEISe2e');
    await page.getByRole('button', { name: 'Guardar pie de página' }).click();
    await expect(page.getByText('Pie de página actualizado')).toBeVisible();

    await page.goto('/noticias');
    const join = page.getByRole('link', { name: /Únete al canal de WhatsApp/ });
    await expect(join).toHaveCount(1); // solo el flotante, sin repetirlo en el pie
    await expect(join).toBeVisible();
    await expect(join).toHaveAttribute('href', 'https://whatsapp.com/channel/0029VaCEISe2e');

    // Se deja como estaba: sin enlace no hay botón
    await page.goto('/admin/configuracion?tab=pie');
    await page.getByLabel('Canal oficial de WhatsApp').fill('');
    await page.getByRole('button', { name: 'Guardar pie de página' }).click();
    await expect(page.getByText('Pie de página actualizado')).toBeVisible();
  });
});
