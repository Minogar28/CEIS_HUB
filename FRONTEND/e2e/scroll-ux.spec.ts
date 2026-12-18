import { test, expect } from '@playwright/test';

test.describe('Comportamiento de scroll (header, back-to-top, barra de progreso)', () => {
  test('el botón "volver arriba" aparece tras hacer scroll y sube la página', async ({ page }) => {
    await page.goto('/pensum?vista=lista');
    // La página se carga en diferido: sin contenido no hay 1000px que desplazar
    await page.getByText(/Cálculo/i).first().waitFor();
    const button = page.locator('button[aria-label="Volver al inicio de la página"]');
    await expect(button).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(button).toBeVisible();

    await button.click();
    await expect
      .poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 })
      .toBeLessThan(50);
  });

  test('la barra de progreso de scroll crece a medida que se avanza en Pensum', async ({
    page,
  }) => {
    await page.goto('/pensum?vista=lista');
    const fill = page.locator('[aria-label="Progreso de lectura"] > div');

    await page.evaluate(() => window.scrollTo(0, 0));
    const widthAtTop = await fill.evaluate((el) => parseFloat((el as HTMLElement).style.width));

    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect
      .poll(() => fill.evaluate((el) => parseFloat((el as HTMLElement).style.width)))
      .toBeGreaterThan(widthAtTop);
  });

  test('la barra de progreso también está montada en Sobre el CEIS y en la ficha de un semillero', async ({
    page,
  }) => {
    await page.goto('/ceis');
    await expect(page.locator('[aria-label="Progreso de lectura"]')).toHaveCount(1);

    await page.goto('/semilleros/sidca');
    await expect(page.locator('[aria-label="Progreso de lectura"]')).toHaveCount(1);
  });

  test('el header se oculta al bajar y reaparece al subir', async ({ page }) => {
    await page.goto('/ceis'); // '/' exige sesión
    await page.waitForSelector('#main-content');
    const header = page.locator('header').first();

    // Scroll hacia abajo en pasos (el hook necesita superar el umbral de dirección)
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect
      .poll(() => header.evaluate((el) => el.className))
      .toContain('-translate-y-full');

    await page.evaluate(() => window.scrollTo(0, 850));
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect
      .poll(() => header.evaluate((el) => el.className))
      .toContain('translate-y-0');
  });
});
