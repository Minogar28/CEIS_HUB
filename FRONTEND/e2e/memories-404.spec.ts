import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

const PNG = readFileSync('public/direccion-bienestar.png');

test('Recuerdos: se suben varias fotos en Configuración y salen en carrusel en el inicio', async ({ page }) => {
  test.setTimeout(45_000);
  const caption = `Hackathon E2E ${Date.now()}`;
  await loginAs(page, 'superadmin@unicartagena.edu.co');
  await page.goto('/admin/configuracion?tab=recuerdos');

  await page.getByLabel('Fotos de recuerdos').setInputFiles([
    { name: 'uno.png', mimeType: 'image/png', buffer: PNG },
    { name: 'dos.png', mimeType: 'image/png', buffer: PNG },
  ]);
  await expect(page.getByRole('textbox', { name: 'Pie de la foto 2' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Pie de la foto 1' }).fill(caption);
  // Reordenar: la primera pasa a segunda
  await page.getByRole('button', { name: 'Mover la foto 1 después' }).click();
  await expect(page.getByRole('textbox', { name: 'Pie de la foto 2' })).toHaveValue(caption);
  await page.getByRole('button', { name: 'Guardar recuerdos' }).click();
  await expect(page.getByText(/Recuerdos guardados/)).toBeVisible();

  await page.goto('/');
  const carousel = page.getByRole('region', { name: 'Recuerdos del CEIS' });
  await carousel.scrollIntoViewIfNeeded();
  await expect(carousel.getByRole('img', { name: 'Recuerdo 1 de 2' })).toBeVisible();
  await carousel.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(carousel.getByRole('img', { name: caption })).toBeVisible();
  await expect(carousel.getByText(caption)).toBeVisible();

  // Limpieza: sin fotos la sección desaparece del inicio
  await page.goto('/admin/configuracion?tab=recuerdos');
  for (const n of [2, 1]) await page.getByRole('button', { name: `Quitar la foto ${n}` }).click();
  await page.getByRole('button', { name: 'Guardar recuerdos' }).click();
  await expect(page.getByText('Se quitaron todos los recuerdos')).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Recuerdos del CEIS' })).toHaveCount(0);
});

test('404: el mensaje se descifra y queda legible para lectores de pantalla', async ({ page }) => {
  await page.goto('/no-existe-esta-pagina');
  await expect(page.getByRole('heading', { level: 1, name: '¡Ups!' })).toBeVisible();
  // El texto real está en la copia para lectores de pantalla (las letras animadas van ocultas)
  await expect(page.locator('.sr-only', { hasText: 'parece que esto no está disponible' })).toBeAttached();
  // Al terminar, las letras visibles muestran el texto real
  await expect(page.locator('h1 [aria-hidden]')).toHaveText('¡Ups!', { timeout: 5_000 });
  await expect(page.locator('svg .circuit-pulse').first()).toBeAttached();
});
