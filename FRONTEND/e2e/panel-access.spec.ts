import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { loginAs } from './helpers';

test.describe('Acceso al panel según permisos', () => {
  for (const email of ['tutor.sidca@unicartagena.edu.co', 'editor@unicartagena.edu.co']) {
    test(`${email.split('@')[0]} ve "Panel" en el menú de la cuenta y entra a sus módulos`, async ({ page }) => {
      await loginAs(page, email);
      await page.goto('/noticias');
      // La barra superior ya no lo muestra: solo el menú de la cuenta
      await expect(page.getByRole('banner').getByRole('link', { name: 'Panel', exact: true })).toHaveCount(0);
      await page.getByRole('button', { name: /^Cuenta de/ }).click();
      const panel = page.locator('#menu-cuenta').getByRole('link', { name: 'Panel' });
      await expect(panel).toBeVisible();
      await panel.click();
      await expect(page).toHaveURL(/\/admin$/);
      await expect(page.getByRole('navigation', { name: 'Panel' })).toBeVisible();
    });
  }

  test('un estudiante sin más permisos no ve el botón Panel', async ({ page }) => {
    await loginAs(page, 'estudiante@unicartagena.edu.co');
    await page.goto('/noticias');
    await page.getByRole('button', { name: /^Cuenta de/ }).click();
    await expect(page.locator('#menu-cuenta').getByRole('link', { name: 'Panel' })).toHaveCount(0);
  });
});

test('la foto de grupo del periodo vigente sale en Sobre el CEIS', async ({ page }) => {
  await loginAs(page, 'superadmin@unicartagena.edu.co');
  const origin = new URL(page.url()).origin;
  const headers = { Origin: origin };

  const { period } = (await (await page.request.get('/api/ceis/board-periods/current')).json()) as {
    period: { id: string; name: string };
  };
  const uploadPhoto = async () => {
    const upload = await page.request.post('/api/files/images', {
      headers,
      multipart: { file: { name: 'grupo.png', mimeType: 'image/png', buffer: readFileSync('public/direccion-bienestar.png') } },
    });
    expect(upload.status()).toBe(201);
    return ((await upload.json()) as { url: string }).url;
  };
  const urls = [await uploadPhoto(), await uploadPhoto()];
  const patch = await page.request.patch(`/api/ceis/board-periods/${period.id}`, { headers, data: { groupPhotos: urls } });
  expect(patch.ok()).toBe(true);

  // Varias fotos: carrusel con flechas; la primera se ve y "siguiente" pasa a la segunda
  await page.goto('/ceis');
  const carousel = page.getByRole('region', { name: `Fotos de grupo de la Junta Directiva, periodo ${period.name}` });
  await carousel.scrollIntoViewIfNeeded();
  const first = carousel.getByRole('img', { name: /\(1 de 2\)$/ });
  await expect(first).toBeVisible();
  await expect(first).toHaveAttribute('src', new RegExp(urls[0].replace(/^\/api/, '')));
  await carousel.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(carousel.getByRole('button', { name: 'Ir a la foto 2' })).toHaveAttribute('aria-current', 'true');
});
