import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Simulador de notas', () => {
  test('sin sesión lleva al login', async ({ page }) => {
    await page.goto('/simulador-notas');
    await expect(page).toHaveURL(/\/login/);
  });

  test('calcula lo que falta y la definitiva con el tercer corte', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem('ceis_grade_sim:SIS-2019');
      localStorage.removeItem('ceis_grade_subjects:SIS-2019');
    });
    await loginAs(page, 'admin@unicartagena.edu.co');
    await page.goto('/simulador-notas?pensum=SIS-2019');
    await expect(page.getByRole('heading', { name: 'Simulador de notas' })).toBeVisible();

    // Sin materias por defecto: el estudiante las elige
    await expect(page.getByText('Elige las materias que quieres simular')).toBeVisible();
    await page.getByRole('button', { name: 'Elegir materias' }).click();
    const picker = page.getByRole('dialog');
    // La casilla real está oculta bajo la dibujada: se marca como lo haría una persona, en su fila
    await picker.locator('label').filter({ has: page.getByRole('checkbox') }).first().click();
    await expect(picker.getByRole('checkbox').first()).toBeChecked();
    await picker.getByRole('button', { name: 'Simular' }).click();

    const row = page.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 3 }) });
    await expect(row).toHaveCount(1);
    const name = (await row.getByRole('heading', { level: 3 }).textContent())!.trim();

    await row.getByLabel(`Corte 1 de ${name}`).fill('3');
    await row.getByLabel(`Corte 2 de ${name}`).fill('3,5');
    await expect(row.getByText('necesitas en el corte 3')).toBeVisible();
    await expect(row.getByText('3,88', { exact: true })).toBeVisible();
    await expect(row.getByLabel(`Corte 3 de ${name}`)).toHaveAttribute('placeholder', '3,88');

    await row.getByLabel(`Corte 3 de ${name}`).fill('4');
    await expect(row.getByText('3,55', { exact: true })).toBeVisible();
    await expect(row.getByText('Meta cumplida').filter({ visible: true })).toBeVisible();
    await expect(page.getByText('1 con definitiva')).toBeVisible();

    // Borrar pide confirmación y limpia el semestre
    await page.getByRole('button', { name: 'Borrar notas' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Borrar notas' }).click();
    await expect(row.getByLabel(`Corte 1 de ${name}`)).toHaveValue('');

    // Quitarla deja el simulador vacío otra vez
    await row.getByRole('button', { name: `Quitar ${name} del simulador` }).click();
    await expect(page.getByText('Elige las materias que quieres simular')).toBeVisible();
  });
});
