import { expect, type Page } from '@playwright/test';

/** Contraseña de las cuentas demo que siembra BACKEND/scripts/e2e.js. */
export const E2E_PASSWORD = 'Secreta123';

export async function loginAs(page: Page, email: string) {
  await page.goto('/login');
  await page.fill('input[name="email"]', email);
  await page.fill('input[type="password"]', E2E_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.includes('/login'));
}

/** Id real de un semillero a partir de su slug (los ids los asigna la BD). */
export async function seedbedId(page: Page, slug: string): Promise<string> {
  const response = await page.request.get(`/api/seedbeds/${slug}`);
  const body = (await response.json()) as { id: string };
  return body.id;
}

/** El formulario de contacto de /ceis está plegado: se despliega con «Contactar al CEIS». */
export async function openContactForm(page: Page) {
  await page.getByRole('button', { name: 'Contactar al CEIS' }).click();
  await expect(page.locator('input[placeholder="Tu Nombre Completo"]')).toBeVisible();
}

/** Abre «Agregar → Subir archivos» en la gestión documental: ahí vive el input de archivos. */
export async function openUploadDialog(page: Page) {
  await page.getByRole('button', { name: 'Agregar', exact: true }).click();
  await page.getByRole('menuitem', { name: /^Subir archivos/ }).click();
  await expect(page.getByRole('dialog', { name: 'Subir archivos' })).toBeVisible();
}

export interface NewStudent {
  firstName: string;
  lastName: string;
  email: string;
  studentCode: string;
  semester: number;
}

/**
 * Crea una cuenta de estudiante lista para entrar. El autorregistro exige confirmar el correo, así
 * que la crea el superadministrador (sus cuentas nacen verificadas) y luego cierra su sesión.
 */
export async function createStudent(page: Page, student: NewStudent) {
  const headers = { Origin: 'http://localhost:5183' };
  const post = async (path: string, data?: object) => {
    const response = await page.request.post(path, { headers, data });
    expect(response.ok(), await response.text()).toBeTruthy();
  };
  await post('/api/auth/login', { email: 'superadmin@unicartagena.edu.co', password: E2E_PASSWORD });
  await post('/api/users', { ...student, password: E2E_PASSWORD });
  await post('/api/auth/logout');
}
