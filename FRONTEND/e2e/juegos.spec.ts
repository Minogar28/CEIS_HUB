import { expect, test } from '@playwright/test';

test.describe('Juegos', () => {
  test('se llega desde el menú, se juega con teclado, pausa y termina guardando el récord', async ({ page }) => {
    test.setTimeout(60_000);
    // Siempre gato normal y en el mismo lugar: x = 0,05…0,95 según el ancho
    await page.addInitScript(() => {
      Math.random = () => 0.5;
    });
    await page.goto('/ceis');
    await page.getByRole('button', { name: /El CEIS/ }).click();
    await page.locator('#menu-publico').getByRole('link', { name: /Juegos/ }).click();
    await page.getByRole('link', { name: 'Atrapa al gato' }).click();
    await expect(page).toHaveURL(/\/juegos\/atrapa-al-gato$/);

    await page.getByRole('button', { name: 'Jugar' }).click();
    // La canasta sale en el centro, justo debajo del primero
    await expect(page.getByTestId('puntos')).toHaveText('10', { timeout: 8_000 });

    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: 'Juego en pausa' })).toBeVisible();
    await page.getByRole('button', { name: 'Continuar' }).click();

    // Con la canasta en una esquina se escapan los tres
    await page.keyboard.down('ArrowLeft');
    await expect(page.getByRole('heading', { name: 'Fin del juego' })).toBeVisible({ timeout: 25_000 });
    await page.keyboard.up('ArrowLeft');
    await expect(page.getByText('¡Primer récord en este navegador!')).toBeVisible();
    await page.getByLabel('Tu nombre (opcional)').fill('Ana');
    await page.getByRole('button', { name: 'Guardar' }).click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ceis-catch-cat-highscore') ?? 'null'));
    expect(saved).toEqual({ score: 10, name: 'Ana' });

    await page.getByRole('button', { name: 'Jugar de nuevo' }).click();
    await expect(page.getByRole('img', { name: '3 de 3' })).toBeVisible();
  });
});
