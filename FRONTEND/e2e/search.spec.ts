import { test, expect } from '@playwright/test';
import { openContactForm } from './helpers';

const RESULTS = '#resultados-busqueda';
const SEARCH_INPUT = 'input[aria-label="Buscar en CEIS HUB"]';

/**
 * Espera a que PublicLayout haya montado y enganchado el listener global de
 * Ctrl+K (usamos el campo del header como señal de que el efecto ya
 * corrió) antes de disparar el atajo. Sin esto, presionar Ctrl+K inmediatamente
 * después de goto() es una carrera contra el montaje de React.
 */
async function gotoAndWaitReady(page: import('@playwright/test').Page, path = '/noticias') {
  // '/' exige sesión: el buscador se prueba en una página pública
  await page.goto(path);
  await page.waitForSelector(SEARCH_INPUT, { state: 'attached' });
}

test.describe('Buscador de la barra (Ctrl+K)', () => {
  test('abre con Ctrl+K cuando no hay un input enfocado', async ({ page }) => {
    await gotoAndWaitReady(page);
    // Sin foco en ningún input (clicar el body podía caer sobre un enlace)
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Control+k');
    await expect(page.locator(RESULTS)).toBeVisible();
  });

  test('cierra con Escape', async ({ page }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await expect(page.locator(RESULTS)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(RESULTS)).toBeHidden();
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
    await expect(input).toHaveAttribute('aria-controls', 'resultados-busqueda');
    await expect(page.locator('#resultados-busqueda')).toHaveAttribute('role', 'listbox');
    await expect(page.locator('[role="option"]').first()).toBeVisible();
  });

  test('REGRESIÓN: no interrumpe al usuario que está escribiendo en otro formulario', async ({
    page,
  }) => {
    // Cubre el hallazgo de auditoría: el listener global no debe robar el foco
    // mientras se llena un formulario público. Nota: /registro y /login viven
    // bajo AuthLayout (sin buscador), así que la carrera real ocurre
    // en páginas de PublicLayout como el formulario de contacto en /ceis.
    await gotoAndWaitReady(page, '/ceis');
    await openContactForm(page);
    const nameInput = page.locator('input[placeholder="Tu Nombre Completo"]');
    await nameInput.click();
    await nameInput.type('Juan Pérez');
    await page.keyboard.press('Control+k');

    await expect(page.locator(RESULTS)).toBeHidden();
    await expect(nameInput).toBeFocused();
    await expect(nameInput).toHaveValue('Juan Pérez');
  });

  test('Ctrl+K sigue cerrando el buscador si ya estaba abierto, aunque el foco esté en su propio input', async ({
    page,
  }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await expect(page.locator(RESULTS)).toBeVisible();
    await page.fill(SEARCH_INPUT, 'pensum');
    await page.keyboard.press('Control+k');
    await expect(page.locator(RESULTS)).toBeHidden();
  });

  test('navegación por teclado: flecha abajo mueve la selección y Enter navega', async ({
    page,
  }) => {
    await gotoAndWaitReady(page);
    await page.keyboard.press('Control+k');
    await expect(page.locator(SEARCH_INPUT)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.locator(RESULTS)).toBeHidden();
  });

  test('al hacer clic en la barra sale un menú debajo, sin tapar la página, y se cierra al hacer clic fuera', async ({ page }) => {
    await gotoAndWaitReady(page);
    await page.locator(SEARCH_INPUT).click();
    await expect(page.locator(RESULTS)).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const [bar, menu] = [await page.locator(SEARCH_INPUT).boundingBox(), await page.locator(RESULTS).boundingBox()];
    expect(menu!.y).toBeGreaterThan(bar!.y + bar!.height);
    await page.mouse.click(20, 500);
    await expect(page.locator(RESULTS)).toBeHidden();
  });

  test('en celulares se abre desde el menú y Escape devuelve el foco', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await gotoAndWaitReady(page);
    await expect(page.locator(SEARCH_INPUT)).toBeHidden();
    const menuButton = page.getByRole('button', { name: 'Abrir menú de navegación' });
    await menuButton.click();
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.locator(SEARCH_INPUT)).toBeFocused();
    await expect(page.locator(RESULTS)).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(page.locator(SEARCH_INPUT)).toBeHidden();
    await expect(menuButton).toBeFocused();
  });
});
