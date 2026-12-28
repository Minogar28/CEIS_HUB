import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

const overflow = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;

for (const width of [375, 1024, 1280]) {
  test(`nada se sale de la pantalla a ${width} px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 800 });
    await loginAs(page, 'superadmin@unicartagena.edu.co');
    for (const path of ['/', '/noticias', '/eventos', '/calendario', '/ceis', '/admin/analitica', '/admin/auditoria', '/admin/configuracion', '/admin/ceis/junta-directiva', '/admin/documentos', '/perfil', '/semilleros', '/juegos', '/juegos/atrapa-al-gato']) {
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(await page.evaluate(overflow), path).toBeLessThanOrEqual(0);
    }
  });
}
