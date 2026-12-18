import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Guía de estudio', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.clear());
  });

  test('pensum y semestre se eligen en el menú de filtros', async ({ page }) => {
    await page.goto('/guia-estudio');
    await expect(page.getByRole('heading', { name: 'Guía de estudio' })).toBeVisible();

    await page.getByRole('button', { name: 'Filtros' }).click();
    const filters = page.getByRole('group', { name: 'Filtros' });
    await expect(filters.getByRole('radio', { checked: true })).toContainText('SIS-2019');
    await filters.getByRole('searchbox', { name: 'Buscar pensum' }).fill('no-existe-zzz');
    await expect(filters.getByText('Ningún pensum coincide con la búsqueda.')).toBeVisible();
    await filters.getByRole('searchbox', { name: 'Buscar pensum' }).fill('');
    await filters.getByLabel('Semestre').selectOption('2');
    await expect(page).toHaveURL(/semestre=2/);
    await expect(page.getByText(/Semestre 2 · \d+ asignaturas/)).toBeVisible();
  });

  test('el simulador calcula lo que falta y la definitiva con el tercer corte', async ({ page }) => {
    await page.goto('/guia-estudio');
    const simulator = page.getByRole('region', { name: 'Simulador de notas' });
    const row = simulator.getByRole('row').nth(1);
    const name = (await row.getByRole('rowheader').locator('span').first().textContent())!.trim();

    await simulator.getByLabel(`Corte 1 de ${name}`).fill('3');
    await simulator.getByLabel(`Corte 2 de ${name}`).fill('3,5');
    await expect(row.getByText('necesitas en el corte 3')).toBeVisible();
    await expect(row.getByText('3,88', { exact: true })).toBeVisible();
    await expect(simulator.getByLabel(`Corte 3 de ${name}`)).toHaveAttribute('placeholder', '3,88');

    await simulator.getByLabel(`Corte 3 de ${name}`).fill('4');
    await expect(row.getByText('3,55', { exact: true })).toBeVisible();
    await expect(row.getByText('Meta cumplida')).toBeVisible();
    await expect(simulator.getByText('1 con definitiva', { exact: false })).toBeVisible();

    // La búsqueda filtra las filas
    await page.getByPlaceholder('Buscar asignatura o recurso').fill('zzzz-no-existe');
    await expect(simulator.getByText('Ninguna asignatura coincide con la búsqueda.')).toBeVisible();
  });
});

test('el pensum cambia entre malla y lista por semestre con iconos y muestra su jornada', async ({ page }) => {
  await page.goto('/pensum');
  const views = page.getByRole('group', { name: 'Vista' });
  await expect(views.getByRole('button', { name: 'Vista de malla' })).toBeVisible();
  await views.getByRole('button', { name: 'Vista de lista por semestre' }).click();
  await expect(views.getByRole('button', { name: 'Vista de lista por semestre' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/vista=lista/);
  await expect(page.getByText('SIS-2019 · Creado en 2019 · Jornada diurna')).toBeVisible();
});

test('semestre, área y pensum del pensum público van en el menú de filtros', async ({ page }) => {
  await page.goto('/pensum?vista=lista');
  await page.getByRole('button', { name: 'Filtros' }).click();
  const filters = page.getByRole('group', { name: 'Filtros' });
  await expect(filters.getByRole('radiogroup', { name: 'Pensum' })).toBeVisible();
  await filters.getByLabel('Semestre').selectOption('3');
  await expect(page.getByRole('button', { name: 'Filtros (1 aplicados)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Semestre 3', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Semestre 1', exact: true })).toHaveCount(0);

  const area = filters.getByLabel('Área de conocimiento');
  const firstArea = (await area.locator('option').nth(1).getAttribute('value'))!;
  await area.selectOption(firstArea);
  await expect(page.getByRole('button', { name: 'Filtros (2 aplicados)' })).toBeVisible();
  await filters.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(page.getByRole('button', { name: 'Filtros', exact: true })).toBeVisible();
});

test('la guía es un módulo aparte del pensum y el Administrador CEIS la edita', async ({ page }) => {
  await loginAs(page, 'admin@unicartagena.edu.co');
  await page.goto('/admin/guia-estudio');
  // Tiene su propia entrada en el menú, aparte de Pensum
  await expect(page.getByRole('navigation').getByText('Guía de estudio', { exact: true })).toHaveCount(1);

  const row = page.locator('tbody tr').first();
  await expect(row).toBeVisible();
  const subject = (await row.locator('span.font-semibold').textContent())!.trim();
  const semester = (await row.locator('td').nth(1).textContent())!.trim();
  const title = `Video de repaso ${Date.now()}`;

  await row.getByRole('button', { name: `Recursos de ${subject}` }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Añadir recurso' }).click();
  await dialog.getByLabel('Título').fill(title);
  await dialog.getByRole('button', { name: 'Añadir recurso' }).click();
  await expect(page.getByText('Recurso añadido')).toBeVisible();
  await expect(dialog.getByText(title)).toBeVisible();
  await page.keyboard.press('Escape');

  await page.goto(`/guia-estudio?semestre=${semester}`);
  await expect(page.getByText(title)).toBeVisible();
});
