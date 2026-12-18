import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Perfil', () => {
  test('la foto de la barra lleva al perfil y un administrador descarga su credencial', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin');
    await page.getByRole('button', { name: /^Cuenta de/ }).click();
    await page.getByRole('link', { name: 'Perfil', exact: true }).click();
    await expect(page).toHaveURL(/\/perfil$/);
    await expect(page.getByRole('heading', { name: 'Mi perfil' })).toBeVisible();

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar credencial' }).click();
    expect((await download).suggestedFilename()).toMatch(/^credencial-ceis-.+\.png$/);
  });

  test('una cuenta sin cargo ve su tarjeta, sin credencial, y corrige su teléfono', async ({ page }) => {
    const code = `0222${Date.now().toString().slice(-6)}`;
    const response = await page.request.post('/api/auth/register', {
      headers: { Origin: 'http://localhost:5183' },
      data: {
        firstName: 'Estudiante',
        lastName: 'Perfil',
        email: `perfil.${code}@unicartagena.edu.co`,
        studentCode: code,
        semester: 3,
        password: 'Secreta123',
      },
    });
    expect(response.ok(), await response.text()).toBeTruthy();
    await loginAs(page, `perfil.${code}@unicartagena.edu.co`);
    await page.goto('/perfil');
    await expect(page.getByRole('heading', { name: 'Estudiante Perfil' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Descargar credencial' })).toHaveCount(0);

    await page.getByLabel('Teléfono').fill('300 123 4567');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByText('Perfil actualizado')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Teléfono')).toHaveValue('300 123 4567');
  });

  test('el menú de la cuenta cambia la contraseña y cierra la sesión', async ({ page }) => {
    const code = `0333${Date.now().toString().slice(-6)}`;
    const email = `clave.${code}@unicartagena.edu.co`;
    const response = await page.request.post('/api/auth/register', {
      headers: { Origin: 'http://localhost:5183' },
      data: { firstName: 'Cambio', lastName: 'Clave', email, studentCode: code, semester: 2, password: 'Secreta123' },
    });
    expect(response.ok(), await response.text()).toBeTruthy();
    await loginAs(page, email);
    await page.goto('/noticias');
    const account = page.getByRole('button', { name: /^Cuenta de/ });
    await account.click();
    await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Contraseña actual').fill('Equivocada1');
    await dialog.getByLabel('Contraseña nueva', { exact: true }).fill('NuevaClave1');
    await dialog.getByLabel('Repite la contraseña nueva').fill('NuevaClave1');
    await dialog.getByRole('button', { name: 'Guardar contraseña' }).click();
    await expect(dialog.getByText('La contraseña actual no es correcta', { exact: true })).toBeVisible();
    await dialog.getByLabel('Contraseña actual').fill('Secreta123');
    await dialog.getByRole('button', { name: 'Guardar contraseña' }).click();
    await expect(page.getByText(/Contraseña actualizada/)).toBeVisible();

    await account.click();
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('heading', { name: /Hasta pronto/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Volver a entrar' })).toBeVisible();
  });

  test('sin sesión el perfil pide iniciarla', async ({ page }) => {
    await page.goto('/perfil');
    await expect(page).toHaveURL(/\/login/);
  });
});
