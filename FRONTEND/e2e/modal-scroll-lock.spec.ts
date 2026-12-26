import { test, expect } from '@playwright/test';
import { openUploadDialog } from './helpers';

async function loginAsSuperadmin(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'superadmin@unicartagena.edu.co');
  await page.fill('input[type="password"]', 'Secreta123');
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.includes('/login'));
}

test.describe('Bloqueo de scroll del body (useBodyScrollLock)', () => {
  test('el menú móvil bloquea el scroll y lo libera al cerrar con Escape', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/noticias'); // '/' exige sesión
    await page.click('button[aria-label="Abrir menú de navegación"]');
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden');

    await page.keyboard.press('Escape');
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .not.toBe('hidden');
  });

  test('ConfirmDialog bloquea el scroll y lo libera al cerrar', async ({ page }) => {
    await loginAsSuperadmin(page);
    await page.goto('/admin/seguridad/roles');
    await page.waitForSelector('text=Editor de contenidos');

    await page.locator('button[title="Eliminar rol"]:not([disabled])').first().click();
    await expect(page.getByText('Esta acción no se puede deshacer')).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(page.getByText('Esta acción no se puede deshacer')).toBeHidden();
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .not.toBe('hidden');
  });

  test('el sidebar móvil del panel admin bloquea y libera el scroll igual que el sitio público', async ({
    page,
  }) => {
    await loginAsSuperadmin(page);
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/admin');
    await page.click('button[aria-label="Abrir menú"]');
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden');
    await page.keyboard.press('Escape');
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .not.toBe('hidden');
  });
});

test.describe('Regresión: FileDropzone tras el refactor de validación de tipo (MIME + extensión)', () => {
  test('rechaza un ejecutable disfrazado y acepta un archivo de texto válido', async ({ page }) => {
    await loginAsSuperadmin(page);
    await page.goto('/admin/documentos');
    await openUploadDialog(page);

    await page.setInputFiles('input[type="file"]', {
      name: 'malware.exe',
      mimeType: 'application/x-msdownload',
      buffer: Buffer.from('contenido simulado'),
    });
    await expect(page.getByText(/formato no permitido/i)).toBeVisible();

    await page.setInputFiles('input[type="file"]', {
      name: 'acta-prueba-e2e.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('contenido de prueba'),
    });
    await expect(page.getByText('Archivo subido', { exact: true })).toBeVisible({ timeout: 15_000 });
  });
});

test('no hay errores de consola durante un recorrido básico del sitio público', async ({ page }) => {
  test.setTimeout(45_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  for (const path of ['/', '/noticias', '/eventos', '/semilleros', '/pensum', '/ceis']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }

  expect(errors, `Errores de consola encontrados:\n${errors.join('\n')}`).toHaveLength(0);
});
