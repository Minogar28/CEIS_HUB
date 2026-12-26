import { test, expect, type Page } from '@playwright/test';

interface Item {
  title: string;
  slug: string;
}

const first = async (page: Page, url: string) => ((await (await page.request.get(url)).json()) as { data: Item[] }).data[0];

const CASES = [
  { kind: 'noticia', list: '/noticias', api: '/api/news?limit=1', detail: 'news', missing: /no encontramos ese comunicado/i },
  {
    kind: 'evento',
    list: '/eventos',
    api: '/api/events?limit=1&tab=upcoming&sortBy=startDate&sortDir=asc',
    detail: 'events',
    missing: /no encontramos ese evento/i,
  },
] as const;

for (const c of CASES) {
  test.describe(`Enlace directo a ${c.kind}`, () => {
    test('se abre desde la portada, sobrevive a recargar y Atrás regresa', async ({ page }) => {
      const item = await first(page, c.api);
      await page.goto('/');
      await page.locator('#main-content').getByRole('link', { name: item.title }).click();
      await expect(page).toHaveURL(new RegExp(`${c.list}/${item.slug}$`));
      await expect(page.getByRole('dialog', { name: item.title })).toBeVisible();

      await page.reload();
      await expect(page.getByRole('dialog', { name: item.title })).toBeVisible();

      await page.goBack();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    test('desde el listado, cerrar y Atrás devuelven al listado con el foco', async ({ page }) => {
      const item = await first(page, c.api);
      await page.goto(c.list);
      await page.getByRole('button', { name: /lista/i }).click();
      const link = page.locator('#main-content').getByRole('link', { name: item.title });
      await link.click();
      const dialog = page.getByRole('dialog', { name: item.title });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: 'Cerrar' }).last().click();
      await expect(page).toHaveURL(new RegExp(`${c.list}$`));
      await expect(link).toBeFocused();

      await link.click();
      await expect(dialog).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${c.list}$`));
      await expect(dialog).toHaveCount(0);
      await expect(link).toBeFocused();
    });

    test('un enlace que no existe avisa y deja el listado disponible', async ({ page }) => {
      await page.goto(`${c.list}/no-existe-en-ningun-lado`);
      await expect(page.getByText(c.missing)).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.locator('#main-content').getByRole('navigation', { name: 'Paginación' })).toBeVisible();
    });

    test('un fallo del servidor se distingue y se puede reintentar', async ({ page }) => {
      const item = await first(page, c.api);
      const url = new RegExp(`/api/${c.detail}/fuera-de-servicio$`);
      let fail = true;
      await page.route(url, async (route) => {
        if (fail) await route.fulfill({ status: 500, json: { message: 'Fallo simulado' } });
        else await route.fulfill({ response: await route.fetch({ url: route.request().url().replace('fuera-de-servicio', item.slug) }) });
      });
      await page.goto(`${c.list}/fuera-de-servicio`);
      await expect(page.getByText(c.missing)).toHaveCount(0);
      const retry = page.getByRole('button', { name: 'Reintentar' });
      await expect(retry).toBeVisible();
      fail = false;
      await retry.click();
      await expect(page.getByRole('dialog', { name: item.title })).toBeVisible();
    });
  });
}

test('la paleta de comandos abre la noticia, no solo el listado', async ({ page }) => {
  const item = await first(page, '/api/news?limit=1');
  await page.goto('/pensum');
  await page.locator('button[aria-label*="Buscar en CEIS HUB"]').first().click();
  await page.getByRole('combobox').fill(item.title.slice(0, 30));
  await page.getByRole('option', { name: new RegExp(item.title.slice(0, 20)) }).click();
  await expect(page).toHaveURL(new RegExp(`/noticias/${item.slug}$`));
  await expect(page.getByRole('dialog', { name: item.title })).toBeVisible();
});

test('Compartir copia el enlace de ese comunicado', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  // Sin menú de compartir del sistema, se copia al portapapeles
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }));
  const item = await first(page, '/api/news?limit=1');
  await page.goto(`/noticias/${item.slug}`);
  await page.getByRole('dialog').getByRole('button', { name: 'Compartir' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain(`/noticias/${item.slug}`);
});
