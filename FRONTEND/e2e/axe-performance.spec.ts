import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { loginAs } from './helpers';

/** Fallas graves o críticas de WCAG 2.1 A/AA; los detalles salen en el mensaje si algo falla. */
async function expectNoSeriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const serious = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodo(s) — ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} [${(n.any[0]?.message ?? n.failureSummary ?? '').slice(0, 160)}]`).join(' | ')}`);
  expect(serious, serious.join('\n')).toEqual([]);
}

test.describe('Accesibilidad con axe', () => {
  for (const [path, ready] of [
    ['/noticias', '#main-content'],
    ['/eventos', '#main-content'],
    ['/semilleros', '#main-content'],
    ['/pensum', '#main-content'],
    ['/guia-estudio', '#main-content'],
    ['/ceis', '#main-content'],
    ['/juegos', '#main-content'],
    ['/juegos/atrapa-al-gato', '#main-content'],
    ['/login', 'form'],
    ['/no-existe-esta-pagina', 'h1'],
  ] as const) {
    test(`${path} no tiene fallas graves`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.waitForSelector(ready);
      await page.waitForLoadState('networkidle');
      await expectNoSeriousViolations(page);
    });
  }

  test('el inicio y el panel no tienen fallas graves', async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    for (const path of ['/', '/admin', '/admin/configuracion']) {
      await page.goto(path);
      await page.waitForSelector('#main-content');
      await page.waitForLoadState('networkidle');
      await expectNoSeriousViolations(page);
    }
  });
});

test.describe('Rendimiento en reposo', () => {
  // Mide tiempo de CPU y memoria de JavaScript con la página quieta. Detecta regresiones como el
  // fondo animado anterior, que repintaba toda la pantalla en cada fotograma.
  test('el inicio casi no usa CPU cuando nadie interactúa', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Las métricas salen del protocolo de Chrome');
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    await page.goto('/');
    await page.waitForSelector('#main-content');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const metric = async (name: string) => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === name)?.value ?? 0;
    const before = await metric('TaskDuration');
    await page.waitForTimeout(3000);
    const busy = (await metric('TaskDuration')) - before;
    const heapMb = (await metric('JSHeapUsedSize')) / 1024 / 1024;

    // Carruseles con pase automático y poco más: muy por debajo del 15 % de un núcleo
    expect(busy, `CPU ocupada ${busy.toFixed(2)} s de 3 s`).toBeLessThan(0.45);
    expect(heapMb, `Memoria JS ${heapMb.toFixed(0)} MB`).toBeLessThan(120);
  });
});
