import { test, expect, type Locator, type Page } from '@playwright/test';
import { loginAs } from './helpers';

const SUPERADMIN = 'superadmin@unicartagena.edu.co';

const focusIsInside = (dialog: Locator) => dialog.evaluate((node) => node.contains(document.activeElement));

async function cyclesInside(page: Page, dialog: Locator, key: 'Tab' | 'Shift+Tab', times = 12) {
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    expect(await focusIsInside(dialog), `${key} #${i + 1} sacó el foco del diálogo`).toBe(true);
  }
}

test.describe('Foco de los diálogos', () => {
  test('una confirmación destructiva tiene nombre, empieza en Cancelar, atrapa el foco y lo devuelve', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    await page.goto('/admin/seguridad/roles');
    const trigger = page.locator('button[title="Eliminar rol"]:not([disabled])').first();
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: /Eliminar el rol/ });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(/no se puede deshacer/);
    await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused();
    await cyclesInside(page, dialog, 'Tab', 5);
    await cyclesInside(page, dialog, 'Shift+Tab', 5);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('un formulario en modal recibe el foco en su primer campo y anuncia sus errores', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    await page.goto('/admin/seguridad/usuarios');
    const trigger = page.getByRole('button', { name: 'Nuevo usuario' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: /usuario/i });
    const firstName = dialog.getByLabel(/^Nombre/).first();
    await expect(firstName).toBeFocused();
    await cyclesInside(page, dialog, 'Shift+Tab', 4);
    await dialog.getByRole('button', { name: /Crear/ }).click();
    await expect(firstName).toHaveAttribute('aria-invalid', 'true');
    await expect(firstName).toHaveAccessibleDescription(/.+/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('Escape cierra solo la capa de arriba', async ({ page }) => {
    await loginAs(page, SUPERADMIN);
    await page.goto('/admin/eventos');
    const trigger = page.getByRole('button', { name: 'Ver inscritos' }).first();
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: /Inscritos/ });
    await dialog.getByRole('button', { name: /^Filtros/ }).click();
    await expect(page.getByRole('group', { name: 'Filtros' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('group', { name: 'Filtros' })).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('la paleta de comandos devuelve el foco a quien la abrió', async ({ page }) => {
    await page.goto('/noticias');
    const trigger = page.locator('button[aria-label*="Buscar en CEIS HUB"]').first();
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Búsqueda global en CEIS HUB' });
    await expect(dialog.getByRole('combobox')).toBeFocused();
    await cyclesInside(page, dialog, 'Tab', 3);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('la inscripción a un evento es un diálogo modal con nombre', async ({ page }) => {
    await page.goto('/eventos');
    const trigger = page.getByRole('button', { name: 'Inscribirme', exact: true }).first();
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/.+/);
    await cyclesInside(page, dialog, 'Tab', 10);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
