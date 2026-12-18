import { test, expect } from '@playwright/test';
import { loginAs, seedbedId } from './helpers';

/**
 * Cubre la autorización por propiedad de recurso de src/lib/seedbedPolicy.ts:
 * un docente tutor administra SOLO el semillero donde figura como tutor, nunca
 * los ajenos, aunque cambie el id en la URL a mano.
 *
 * Cuentas demo (BACKEND/scripts/demo-data.json): tutor.sidca@ tutora SIDCA,
 * tutor.gia@ tutora GIA. Ninguna de las dos tiene seedbeds.update global.
 */

test.describe('Autorización por propiedad de recurso — tutores de semillero', () => {
  test('un tutor solo ve el botón Editar habilitado en su propio semillero', async ({ page }) => {
    await loginAs(page, 'tutor.sidca@unicartagena.edu.co');
    await page.goto('/admin/semilleros');
    await page.waitForSelector('text=SIDCA');

    const sidcaRow = page.locator('tr', { hasText: 'SIDCA' });
    await expect(sidcaRow.getByTitle('Editar semillero')).toHaveCount(1);

    const giaRow = page.locator('tr', { hasText: 'GIA' });
    await expect(giaRow.getByTitle('Editar semillero')).toHaveCount(0);
  });

  test('REGRESIÓN: un tutor no puede editar el semillero de otro cambiando el id en la URL', async ({
    page,
  }) => {
    await loginAs(page, 'tutor.sidca@unicartagena.edu.co');
    // GIA es tutorado por otra cuenta (tutor.gia@), no por esta sesión
    await page.goto(`/admin/semilleros/${await seedbedId(page, 'gia')}/editar`);
    await page.waitForURL('**/403');
    await expect(page.getByText('Acceso restringido')).toBeVisible();
  });

  test('un tutor puede entrar y editar su propio semillero', async ({ page }) => {
    await loginAs(page, 'tutor.sidca@unicartagena.edu.co');
    await page.goto(`/admin/semilleros/${await seedbedId(page, 'sidca')}/editar`);
    await expect(page.getByRole('heading', { name: 'Editar semillero' })).toBeVisible();
    // No debe caer en /403
    await expect(page).not.toHaveURL(/\/403/);
  });

  test('un tutor sin seedbeds.update ve la lista de tutores pero no puede modificarla', async ({
    page,
  }) => {
    await loginAs(page, 'tutor.sidca@unicartagena.edu.co');
    await page.goto(`/admin/semilleros/${await seedbedId(page, 'sidca')}/editar`);
    // (la propia sesión es Jorge Salgado; Patricia Núñez solo aparece como co-tutora)
    await expect(page.getByText('Patricia Núñez')).toBeVisible();
    // Sin permiso global: no hay buscador para añadir/quitar tutores
    await expect(
      page.getByPlaceholder('Buscar por nombre o correo institucional…')
    ).toHaveCount(0);
  });

  test('un tutor añade un integrante y un proyecto a su propio semillero, y persiste', async ({
    page,
  }) => {
    await loginAs(page, 'tutor.sidca@unicartagena.edu.co');
    await page.goto(`/admin/semilleros/${await seedbedId(page, 'sidca')}/editar`);

    // Integrante
    await page.fill('input[placeholder="Nombre completo"]', 'Estudiante E2E');
    await page.fill('input[placeholder="Código estudiantil"]', '0222019876');
    await page.fill('input[placeholder="Correo institucional"]', 'e2e@unicartagena.edu.co');
    await page.click('button:has-text("Añadir")');
    await expect(page.getByText('Estudiante E2E', { exact: true })).toBeVisible();

    // Proyecto — el formulario principal también tiene textareas propias
    // (Resumen, Descripción extendida), así que se acota al diálogo del modal.
    await page.click('button:has-text("Nuevo")');
    const projectDialog = page.getByRole('dialog');
    await projectDialog.getByPlaceholder('Plataforma CEIS HUB').fill('Proyecto E2E');
    await projectDialog
      .getByPlaceholder('En qué consiste el proyecto')
      .fill('Descripción de prueba con más de diez caracteres.');
    await projectDialog.getByRole('button', { name: 'Crear proyecto' }).click();
    await expect(page.getByText('Proyecto E2E', { exact: true })).toBeVisible();

    // Persistencia tras recargar (quedó guardado en el backend)
    await page.reload();
    await expect(page.getByText('Estudiante E2E', { exact: true })).toBeVisible();
    await expect(page.getByText('Proyecto E2E', { exact: true })).toBeVisible();
  });

  test('las postulaciones de un tutor quedan acotadas a su propio semillero', async ({ page }) => {
    await loginAs(page, 'tutor.sidca@unicartagena.edu.co');
    await page.goto('/admin/semilleros/postulaciones');
    await page.getByRole('button', { name: /^Filtros/ }).click();
    await page.getByLabel('Estado').selectOption('all');
    // La única postulación demo de SIDCA es la de Ana Rodríguez
    await expect(page.getByText('Ana Rodríguez')).toBeVisible();
    // La de GIA (Carlos Pérez) no debe aparecer para este tutor
    await expect(page.getByText('Carlos Pérez')).toHaveCount(0);
  });

  test('la ficha pública muestra varios tutores cuando el semillero tiene más de uno', async ({
    page,
  }) => {
    await page.goto('/semilleros/sidca');
    await expect(page.getByText('Docentes tutores')).toBeVisible();
    await expect(page.getByText('Jorge Salgado')).toBeVisible();
    await expect(page.getByText('Patricia Núñez')).toBeVisible();
  });
});
