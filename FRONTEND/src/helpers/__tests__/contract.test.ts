import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { BUILTIN_MASCOTS, MAX_MASCOT_GIFS, NO_MASCOT } from '@/config/mascots';
import { CATALOG_TYPES } from '@/types/catalogs.types';
import { MODULE_LABELS, SECTION_SPECS } from '@/pages/settings/helpers/siteModules';
import { SECTION_ICONS, type SiteModule } from '@/types/site.types';

/**
 * El frontend repite la *estructura* que define el backend (páginas, secciones, iconos, tipos de catálogo).
 * El contenido no se repite: vive solo en la BD. Aquí se comprueba que la estructura no se separe.
 */
const require = createRequire(import.meta.url);
const shared = (name: string) => require(`../../../../BACKEND/src/Shared/${name}.js`);
const { MODULES, ICONS, SECTION_KEYS } = shared('siteModules') as {
  MODULES: SiteModule[];
  ICONS: string[];
  SECTION_KEYS: Record<SiteModule, string[]>;
};

describe('contrato con el backend', () => {
  it('mismas páginas e iconos', () => {
    expect(Object.keys(MODULE_LABELS)).toEqual(MODULES);
    expect([...SECTION_ICONS]).toEqual(ICONS);
  });

  it('el editor conoce todas las secciones', () => {
    for (const module of MODULES) {
      expect(Object.keys(SECTION_SPECS[module])).toEqual(SECTION_KEYS[module]);
    }
  });

  it('el contenido inicial del seeder trae todas las secciones', () => {
    const seed = require('../../../../BACKEND/src/Database/seeders/data/contenido-sitio.json') as {
      modules: Record<SiteModule, { key: string }[]>;
    };
    for (const module of MODULES) expect(seed.modules[module].map((s) => s.key)).toEqual(SECTION_KEYS[module]);
  });

  it('mismas animaciones incluidas', () => {
    const mascots = shared('mascots') as { BUILTIN_MASCOTS: string[]; NO_MASCOT: string; MAX_MASCOT_GIFS: number };
    expect(Object.keys(BUILTIN_MASCOTS)).toEqual(mascots.BUILTIN_MASCOTS);
    expect([NO_MASCOT, MAX_MASCOT_GIFS]).toEqual([mascots.NO_MASCOT, mascots.MAX_MASCOT_GIFS]);
  });

  it('mismos tipos de catálogo (áreas, líneas, categorías y tipos son datos de la BD)', () => {
    const { CATALOG_TYPES: types } = shared('catalogs') as { CATALOG_TYPES: string[] };
    expect(CATALOG_TYPES.map((c) => c.type).sort()).toEqual([...types].sort());
  });
});
