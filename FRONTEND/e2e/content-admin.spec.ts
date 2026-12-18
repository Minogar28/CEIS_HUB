import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Panel de contenido', () => {
  test('una noticia publicada desde el panel aparece en el portal', async ({ page }) => {
    const title = `Noticia E2E ${Date.now()}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/noticias');
    await page.click('button:has-text("Nueva noticia")');

    const dialog = page.getByRole('dialog');
    await dialog.locator('#titulo').fill(title);
    // La categoría sale del catálogo: no hay una elegida de antemano
    await dialog.getByLabel('Categoría').selectOption('CEIS');
    await dialog.locator('#autor').fill('Comité E2E');
    await dialog.locator('#resumen').fill('Resumen de la noticia creada por la prueba E2E.');
    await dialog.locator('#contenido').fill('Contenido completo de la noticia creada por la prueba E2E.');
    await dialog.getByRole('button', { name: 'Publicar noticia' }).click();
    await expect(page.getByText('Noticia publicada')).toBeVisible();

    await page.goto('/noticias');
    await expect(page.getByText(title).first()).toBeVisible();
  });

  test('el formulario muestra los errores de validación por campo', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/eventos');
    await page.click('button:has-text("Nuevo evento")');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Crear evento' }).click();
    await expect(dialog.getByText('Selecciona una fecha')).toBeVisible();
    await expect(dialog.getByText(/al menos 5 caracteres/)).toBeVisible();
  });

  test('la bandeja de contacto lista los mensajes nuevos', async ({ page }) => {
    await loginAs(page, 'admin@unicartagena.edu.co');
    await page.goto('/admin/contacto');
    // admin-ceis tiene contact.read: no cae en /403
    await expect(page).toHaveURL(/\/admin\/contacto/);
    await expect(page.getByRole('heading', { name: 'Mensajes de contacto' }).first()).toBeVisible();
  });
});
