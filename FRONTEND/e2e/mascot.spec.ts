import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

test('la animación se elige en Configuración y sale en la barra o, en celulares, en el pie', async ({ page }) => {
  test.setTimeout(45_000);
  await loginAs(page, 'superadmin@unicartagena.edu.co');
  await page.goto('/admin/configuracion?tab=animacion');
  const save = page.getByRole('button', { name: 'Guardar animación' });

  await page.getByRole('radio', { name: 'Gato navideño' }).check();
  await save.click();
  await expect(page.getByText('Animación guardada')).toBeVisible();
  await page.goto('/ceis');
  await expect(page.getByTestId('mascot-header').locator('img')).toHaveAttribute('src', '/gato-navidad.gif');
  await expect(page.getByTestId('mascot-header')).toBeVisible();
  await expect(page.getByTestId('mascot-footer')).toBeHidden();

  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByTestId('mascot-header')).toBeHidden();
  await page.getByTestId('mascot-footer').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('mascot-footer')).toBeInViewport();
  // Centrada y de último en el pie
  const [mascot, footer] = [await page.getByTestId('mascot-footer').boundingBox(), await page.locator('footer').boundingBox()];
  expect(Math.abs(mascot!.x + mascot!.width / 2 - 195)).toBeLessThan(2);
  expect(footer!.y + footer!.height - (mascot!.y + mascot!.height)).toBeLessThan(16);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });

  // Un GIF propio queda elegido al subirlo
  await page.goto('/admin/configuracion?tab=animacion');
  await page.getByLabel('Subir GIF', { exact: true }).and(page.locator('input')).setInputFiles({ name: 'mio.gif', mimeType: 'image/gif', buffer: GIF });
  await expect(page.getByRole('radio', { name: 'mio.gif' })).toBeChecked();
  await save.click();
  await expect(save).toBeDisabled();
  await page.goto('/ceis');
  await expect(page.getByTestId('mascot-header').locator('img')).toHaveAttribute('src', /^\/api\/files\//);

  // Al quitarlo vuelve la del gato
  await page.goto('/admin/configuracion?tab=animacion');
  await page.getByRole('button', { name: 'Quitar mio.gif' }).click();
  await expect(page.getByRole('radio', { name: 'Gato del CEIS' })).toBeChecked();
  await save.click();
  await expect(save).toBeDisabled();
});

test('las pestañas de Configuración conservan lo que falta por guardar', async ({ page }) => {
  await loginAs(page, 'superadmin@unicartagena.edu.co');
  await page.goto('/admin/configuracion');
  await expect(page.getByRole('tab', { name: 'Google' })).toHaveAttribute('aria-selected', 'true');

  await page.getByRole('tab', { name: 'Animación' }).click();
  await page.getByRole('radio', { name: 'Ninguna' }).check();
  await page.getByRole('tab', { name: 'Animación' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Pie de página' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Guardar pie de página' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Ninguna' })).toBeHidden();

  await page.getByRole('tab', { name: 'Animación' }).click();
  await expect(page).toHaveURL(/tab=animacion/);
  await expect(page.getByRole('radio', { name: 'Ninguna' })).toBeChecked();
});
