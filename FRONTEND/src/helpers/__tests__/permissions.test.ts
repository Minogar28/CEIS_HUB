import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { ALL_PERMISSIONS, PERMISSIONS } from '../permissions';

const require = createRequire(import.meta.url);
const backend = require('../../../../BACKEND/src/Shared/permissions.js') as {
  PERMISSIONS: Record<string, string>;
  ALL_PERMISSIONS: string[];
};

describe('catálogo de permisos', () => {
  it('es idéntico en frontend y backend (mismas constantes y claves)', () => {
    expect(PERMISSIONS).toEqual(backend.PERMISSIONS);
    expect([...ALL_PERMISSIONS].sort()).toEqual([...backend.ALL_PERMISSIONS].sort());
  });

  it('no tiene claves duplicadas', () => {
    expect(new Set(ALL_PERMISSIONS).size).toBe(ALL_PERMISSIONS.length);
  });
});
