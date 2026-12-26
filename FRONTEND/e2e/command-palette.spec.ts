import { test, expect } from '@playwright/test';
import { openContactForm } from './helpers';

const PALETTE = '[aria-label="Búsqueda global en CEIS HUB"]';
const SEARCH_HINT = 'button[aria-label*="Buscar en CEIS HUB"]';
const SEARCH_INPUT = 'input[placeholder*="Escribe para buscar"]';

/**
 * Espera a que PublicLayout haya montado y enganchado el listener global de
 * Ctrl+K (usamos el botón de atajo del header como señal de que el efecto ya
 * corrió) antes de disparar el atajo. Sin esto, presionar Ctrl+K inmediatamente
 * después de goto() es una carrera contra el montaje de React.
 */
async function gotoAndWaitReady(page: import('@playwright/test').Page, path = '/noticias') {
  // '/' exige sesión: la paleta se prueba en una página pública
  await page.goto(path);
  await page.waitForSelector(SEARCH_HINT, { state: 'attached' });
}

test.describe('Paleta de comandos (Ctrl+K)', () => {
  test('abre con Ctrl+K cuando no hay un input enfocado', async ({ page }) => {
    await gotoAndWaitReady(page);
    // Sin foco en ningún input (clicar el body podía caer sobre un enlace)
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Control+k');
    await expect(page.locator(PALETTE)).toBeVisible();
  });

  test('cierra con Escape', async ({ page }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await expect(page.locator(PALETTE)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(PALETTE)).toBeHidden();
  });

  test('la búsqueda ignora tildes: "calculo" encuentra "Cálculo"', async ({ page }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await page.fill(SEARCH_INPUT, 'calculo');
    await expect(page.getByText(/Cálculo/i).first()).toBeVisible();
  });

  test('encuentra semilleros a través del servicio (no mocks directos)', async ({ page }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await page.fill(SEARCH_INPUT, 'sidca');
    await expect(page.getByText(/SIDCA/i).first()).toBeVisible();
  });

  test('la lista de resultados expone la semántica ARIA de un combobox', async ({ page }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    const input = page.locator(SEARCH_INPUT);
    await expect(input).toHaveAttribute('role', 'combobox');
    await expect(input).toHaveAttribute('aria-controls', 'command-palette-listbox');
    await expect(page.locator('#command-palette-listbox')).toHaveAttribute('role', 'listbox');
    await expect(page.locator('[role="option"]').first()).toBeVisible();
  });

  test('REGRESIÓN: no interrumpe al usuario que está escribiendo en otro formulario', async ({
    page,
  }) => {
    // Cubre el hallazgo de auditoría: el listener global no debe robar el foco
    // mientras se llena un formulario público. Nota: /registro y /login viven
    // bajo AuthLayout (sin paleta de comandos), así que la carrera real ocurre
    // en páginas de PublicLayout como el formulario de contacto en /ceis.
    await gotoAndWaitReady(page, '/ceis');
    await openContactForm(page);
    const nameInput = page.locator('input[placeholder="Tu Nombre Completo"]');
    await nameInput.click();
    await nameInput.type('Juan Pérez');
    await page.keyboard.press('Control+k');

    await expect(page.locator(PALETTE)).toBeHidden();
    await expect(nameInput).toBeFocused();
    await expect(nameInput).toHaveValue('Juan Pérez');
  });

  test('Ctrl+K sigue cerrando la paleta si ya estaba abierta, aunque el foco esté en su propio input', async ({
    page,
  }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await expect(page.locator(PALETTE)).toBeVisible();
    await page.fill(SEARCH_INPUT, 'pensum');
    await page.keyboard.press('Control+k');
    await expect(page.locator(PALETTE)).toBeHidden();
  });

  test('navegación por teclado: flecha abajo mueve la selección y Enter navega', async ({
    page,
  }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await expect(page.locator(SEARCH_INPUT)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.locator(PALETTE)).toBeHidden();
  });
});
