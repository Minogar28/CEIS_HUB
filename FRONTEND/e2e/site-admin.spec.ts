import { test, expect } from '@playwright/test';
import { loginAs, openUploadDialog } from './helpers';

test.describe('Contenido, analítica y auditoría', () => {
  test('editar, ocultar y restaurar una página pública', async ({ page }) => {
    test.setTimeout(45_000);
    const title = `Semilleros E2E ${Date.now()}`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/configuracion?tab=paginas');
    const pages = page.getByRole('group', { name: 'Página' });

    await pages.getByRole('button', { name: 'Semilleros' }).click();
    await page.locator('#seedbeds-header-title').fill(title);
    // Cambiar de página con cambios sin guardar pide confirmación
    await pages.getByRole('button', { name: 'Eventos' }).click();
    await expect(page.getByRole('dialog')).toContainText('Descartar los cambios');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Guardar página' }).click();
    await expect(page.getByText('Página "Semilleros" actualizada')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Guardar página' })).toBeDisabled();

    await page.goto('/semilleros');
    await expect(page.getByRole('heading', { name: title })).toBeVisible();

    await page.goto('/admin/configuracion?tab=paginas');
    await pages.getByRole('button', { name: 'Semilleros' }).click();
    await page.getByRole('button', { name: 'Volver al contenido original' }).click();
    await page.getByRole('button', { name: 'Restaurar', exact: true }).click();
    await expect(page.getByText('Contenido original restaurado')).toBeVisible();
    await expect(page.locator('#seedbeds-header-title')).not.toHaveValue(title);
  });

  test('la historia se escribe en Configuración y sale en Sobre el CEIS antes de la Junta Directiva', async ({ page }) => {
    test.setTimeout(45_000);
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/ceis');
    await expect(page.getByRole('heading', { name: /^Junta Directiva/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nuestra historia' })).toHaveCount(0);

    await page.goto('/admin/configuracion?tab=paginas');
    await page.getByRole('group', { name: 'Página' }).getByRole('button', { name: 'Sobre el CEIS' }).click();
    const history = page.getByRole('group', { name: 'Historia', exact: true });
    await history.locator('#about-history-body').fill('Primer párrafo.\n\nSegundo párrafo.');
    await history.getByRole('button', { name: 'Añadir momento' }).click();
    await history.getByLabel('Título del momento 1').fill('Fundación');
    await history.getByLabel(/^Fecha o año/).fill('1990');
    await page.getByRole('button', { name: 'Guardar página' }).click();
    await expect(page.getByText('Página "Sobre el CEIS" actualizada')).toBeVisible();

    await page.goto('/ceis');
    await expect(page.getByText('Segundo párrafo.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fundación' })).toBeVisible();
    const titles = await page.locator('#main-content h2').allTextContents();
    expect(titles.indexOf('Nuestra historia')).toBeLessThan(titles.findIndex((t) => t.startsWith('Junta Directiva')));
    expect(titles).toContain('Nuestra historia');
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });

    await page.request.delete('/api/site/modules/about', { headers: { Origin: 'http://localhost:5183' } });
  });

  test('una sección oculta desaparece del inicio y el orden se respeta', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/configuracion?tab=paginas');
    const news = page.getByRole('group', { name: 'Noticias recientes' });
    const contact = page.getByRole('group', { name: 'Invitación a contactar' });
    await news.getByRole('switch').click();
    await contact.getByRole('button', { name: 'Subir Invitación a contactar' }).click();
    await page.getByRole('button', { name: 'Guardar página' }).click();
    await expect(page.getByText('Página "Inicio" actualizada')).toBeVisible();

    await page.goto('/');
    const headings = page.locator('#main-content h2');
    await expect(headings.filter({ hasText: 'Próximos' }).or(headings.filter({ hasText: 'ventos' })).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Comunicados y Noticias' })).toHaveCount(0);

    await page.request.delete('/api/site/modules/home', { headers: { Origin: 'http://localhost:5183' } });
  });

  test('un documento publicado se descarga sin sesión desde Sobre el CEIS', async ({ page, browser }) => {
    const name = `acta-publica-${Date.now()}.txt`;
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/documentos');
    await openUploadDialog(page);
    await page.setInputFiles('input[type="file"]', { name, mimeType: 'text/plain', buffer: Buffer.from('acta pública') });
    await expect(page.getByText('Archivo subido', { exact: true })).toBeVisible({ timeout: 15_000 });
    await page.getByLabel('Buscar', { exact: true }).fill(name);
    const publish = page.getByTitle('Publicar en el sitio');
    await expect(publish).toHaveCount(1); // la búsqueda ya respondió
    await publish.click();
    await expect(page.getByText('En el sitio', { exact: true })).toBeVisible();

    const visitor = await (await browser.newContext({ baseURL: 'http://localhost:5183' })).newPage();
    await visitor.goto('/ceis');
    const download = visitor.waitForEvent('download');
    await visitor.getByRole('link', { name: `Descargar ${name}` }).click();
    expect((await download).suggestedFilename()).toBe(name);
  });

  test('analítica cuenta las visitas y su tabla está paginada', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/noticias');
    await page.waitForResponse((r) => r.url().endsWith('/api/analytics/views'), { timeout: 5000 }).catch(() => {});
    await page.goto('/admin/analitica');
    await expect(page.getByRole('heading', { name: 'Visitas por día' })).toBeVisible();
    await expect(page.getByText('30 registros')).toBeVisible();
    const chart = page.getByRole('img', { name: /visitas del/ });
    await chart.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(chart.getByRole('status')).toContainText('visitas');
    await page.getByRole('button', { name: /^Sesiones/ }).click();
    await expect(page.getByRole('heading', { name: 'Sesiones por día' })).toBeVisible();
  });

  test('auditoría filtra por módulo y muestra el detalle', async ({ page }) => {
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/admin/auditoria');
    await page.getByRole('button', { name: /^Filtros/ }).click();
    await page.getByLabel('Módulo').selectOption('users');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('cell', { name: 'Inició sesión' }).first()).toBeVisible();
    await page.getByTitle('Ver detalle').first().click();
    await expect(page.getByRole('dialog')).toContainText('auth.');
  });

  test('un editor sin permiso no entra a auditoría ni a analítica', async ({ page }) => {
    await loginAs(page, 'editor@unicartagena.edu.co');
    for (const path of ['/admin/auditoria', '/admin/analitica']) {
      await page.goto(path);
      await expect(page).toHaveURL(/403/);
    }
  });
});
