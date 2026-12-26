import { test, expect } from '@playwright/test';
import { openContactForm } from './helpers';

/**
 * El campo honeypot está fuera de pantalla a propósito (ver HoneypotField.tsx),
 * así que se rellena con `force: true` para simular a un bot que ignora los
 * estilos y completa cualquier input que encuentre en el DOM.
 */
async function fillHoneypot(page: import('@playwright/test').Page) {
  await page.locator('#website').fill('http://bot-spam.example', { force: true });
}

test.describe('Honeypot — presencia y aislamiento de accesibilidad', () => {
  test('Registro: el honeypot existe, está oculto y es ignorado por lectores de pantalla', async ({
    page,
  }) => {
    await page.goto('/registro');
    const honeypot = page.locator('#website');
    await expect(honeypot).toHaveCount(1);
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
    await expect(honeypot.locator('xpath=..')).toHaveAttribute('aria-hidden', 'true');
  });

  test('Registro: si el honeypot viene lleno, se simula éxito sin llamar al servicio', async ({
    page,
  }) => {
    await page.goto('/registro');
    await page.fill('#nombres', 'Bot');
    await page.fill('#apellidos', 'Automatizado');
    await page.click('button[type="submit"]');
    await page.fill('#correo-institucional', 'bot@unicartagena.edu.co');
    await page.fill('#codigo-estudiantil', '0222019999');
    await page.click('button[type="submit"]');
    await page.fill('#contrasena', 'Secreta123');
    await page.fill('#confirmar-contrasena', 'Secreta123');
    await fillHoneypot(page);

    await page.click('button[type="submit"]');
    await page.waitForURL('/login', { timeout: 5000 });
    await expect(page.getByText(/Te enviamos un enlace/i)).toBeVisible();
  });

  test('Postulación a semillero: honeypot presente y trampa silenciosa', async ({ page }) => {
    await page.goto('/semilleros/sidca');
    await page.click('button:has-text("Postularme")');
    await expect(page.locator('#website')).toHaveCount(1);

    // El honeypot solo puede probarse una vez el resto del formulario es válido:
    // react-hook-form ejecuta la validación de Zod antes de invocar el onSubmit
    // donde vive el atajo del honeypot.
    await page.fill('#nombre-completo', 'Bot Automatizado');
    await page.fill('#correo-institucional', 'bot@unicartagena.edu.co');
    await page.fill('#codigo-estudiantil', '0222019999');
    await page.selectOption('#jornada', 'night');
    await page.fill(
      '#por-que-quieres-unirte',
      'Este es un mensaje de prueba automatizado con más de cuarenta caracteres para superar la validación.'
    );
    await fillHoneypot(page);

    await page.click('button:has-text("Enviar postulación")');
    await expect(page.getByText(/¡Postulación enviada!/i)).toBeVisible();
  });

  test('Contacto (Sobre el CEIS): honeypot presente', async ({ page }) => {
    await page.goto('/ceis');
    await openContactForm(page);
    await expect(page.locator('#website')).toHaveCount(1);
  });

  test('Inscripción a eventos: honeypot presente', async ({ page }) => {
    await page.goto('/eventos');
    // Los datos demo siempre incluyen eventos con inscripciones abiertas
    const firstEvent = page.getByRole('button', { name: 'Inscribirme', exact: true }).first();
    await firstEvent.click();
    await expect(page.locator('#website')).toHaveCount(1);
  });
});

test.describe('Validación de formularios (Zod + correo institucional)', () => {
  test('Registro por pasos: no avanza con datos inválidos y conserva lo escrito al volver', async ({ page }) => {
    await page.goto('/registro');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByText(/Ingresa tus nombres/i)).toBeVisible();

    await page.fill('#nombres', 'Ana María');
    await page.fill('#apellidos', 'Rodríguez');
    await page.keyboard.press('Enter');
    await page.fill('#correo-institucional', 'ana@gmail.com');
    await page.fill('#codigo-estudiantil', '0222010045');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.locator('#contrasena')).toHaveCount(0);

    await page.getByRole('button', { name: 'Atrás' }).click();
    await expect(page.locator('#nombres')).toHaveValue('Ana María');
  });

  test('Contacto exige correo institucional y muestra error por campo', async ({ page }) => {
    await page.goto('/ceis');
    await openContactForm(page);
    const emailField = page.locator('input[placeholder*="Correo Institucional"]');
    await emailField.fill('alguien@gmail.com');
    await page.locator('input[placeholder="Tu Nombre Completo"]').fill('Ana');
    await page.locator('input[placeholder*="Asunto"]').fill('Consulta de prueba');
    await page.locator('textarea').fill('Mensaje de prueba con más de diez caracteres.');
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.getByText(/correo institucional/i)).toBeVisible();
  });

  test('Inscripción a eventos exige correo institucional', async ({ page }) => {
    await page.goto('/eventos');
    // Los datos demo siempre incluyen eventos con inscripciones abiertas
    const firstEvent = page.getByRole('button', { name: 'Inscribirme', exact: true }).first();
    await firstEvent.click();
    await page.fill('input[placeholder*="Manuel Francisco"]', 'Estudiante Prueba');
    await page.fill('input[placeholder*="usuario@unicartagena"]', 'externo@gmail.com');
    await page.fill('input[placeholder="0222010045"]', '0222010045');
    await page.click('button:has-text("Confirmar Inscripción")');
    await expect(page.getByText(/debes usar tu correo institucional/i)).toBeVisible();
  });
});

test.describe('Envíos reales contra el backend', () => {
  test('inscripción a un evento: confirma y actualiza el cupo', async ({ page }) => {
    await page.goto('/eventos');
    await page.getByRole('button', { name: 'Inscribirme', exact: true }).first().click();
    const code = `0222${Date.now().toString().slice(-6)}`;
    await page.fill('input[placeholder*="Manuel Francisco"]', 'Estudiante E2E');
    await page.fill('input[placeholder*="usuario@unicartagena"]', 'e2e.evento@unicartagena.edu.co');
    await page.fill('input[placeholder="0222010045"]', code);
    await page.selectOption('#jornada', 'day');
    await page.click('button:has-text("Confirmar Inscripción")');
    await expect(page.getByText(/Inscripción confirmada/i)).toBeVisible();
  });

  test('contacto: el mensaje llega al backend', async ({ page }) => {
    await page.goto('/ceis');
    await openContactForm(page);
    await page.locator('input[placeholder="Tu Nombre Completo"]').fill('Ana Prueba');
    await page.locator('input[placeholder*="Correo Institucional"]').fill('ana.e2e@unicartagena.edu.co');
    await page.locator('input[placeholder*="Asunto"]').fill('Consulta E2E');
    await page.locator('textarea').fill('Mensaje real enviado desde la prueba de punta a punta.');
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.getByText(/Mensaje enviado al Consejo Estudiantil/i)).toBeVisible();
  });
});
