import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Calendario y vistas', () => {
  test('el calendario público cambia entre mes y semana y abre el detalle', async ({ page }) => {
    await page.goto('/calendario');
    const calendar = page.getByRole('region', { name: 'Calendario' });
    await expect(calendar.getByRole('table')).toBeVisible();

    // Se busca hacia atrás un mes con contenido: los datos demo tienen fechas fijas
    const { data } = (await (await page.request.get('/api/news?limit=1')).json()) as { data: { title: string; publishedAt: string }[] };
    const [news] = data;
    const target = new Date(news.publishedAt);
    const now = new Date();
    const months = (target.getFullYear() - now.getFullYear()) * 12 + target.getMonth() - now.getMonth();
    for (let i = 0; i < Math.abs(months); i++) {
      await page.getByRole('button', { name: months < 0 ? 'Periodo anterior' : 'Periodo siguiente' }).click();
    }
    // Cada entrada es un enlace a la dirección propia de la noticia
    await calendar.getByRole('link', { name: new RegExp(news.title.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first().click();
    await expect(page).toHaveURL(/\/noticias\/.+/);
    await expect(page.getByRole('dialog')).toContainText(news.title);
    // Al cerrar vuelve al calendario, en el mismo mes
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/calendario$/);
    await expect(calendar.getByRole('link', { name: new RegExp(news.title.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first()).toBeVisible();

    await page.getByRole('button', { name: 'Semana', exact: true }).click();
    await expect(calendar.getByRole('table')).toHaveCount(0);
    await expect(calendar.getByText('Domingo')).toBeVisible();
  });

  test('el panel tiene su propio calendario de contenido', async ({ page }) => {
    await loginAs(page, 'editor@unicartagena.edu.co');
    await page.goto('/admin/calendario');
    await expect(page.getByRole('region', { name: 'Calendario' })).toBeVisible();
  });

  test('noticias recuerda la vista elegida', async ({ page }) => {
    await page.goto('/noticias');
    const list = page.getByRole('button', { name: /lista/i });
    await list.click();
    await expect(list).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByRole('button', { name: /lista/i })).toHaveAttribute('aria-pressed', 'true');
  });
});
