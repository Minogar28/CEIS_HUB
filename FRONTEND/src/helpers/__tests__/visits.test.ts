import { describe, expect, it } from 'vitest';
import { visitModuleOf } from '../visits';

describe('visitModuleOf', () => {
  it('agrupa las subrutas en su módulo', () => {
    expect(visitModuleOf('/')).toBe('home');
    expect(visitModuleOf('/semilleros/sidca')).toBe('seedbeds');
    expect(visitModuleOf('/contacto')).toBe('about');
    expect(visitModuleOf('/admin/seguridad/roles')).toBe('panel');
  });

  it('no mide lo que no es un módulo', () => {
    expect(visitModuleOf('/login')).toBeNull();
    expect(visitModuleOf('/noticiasx')).toBeNull();
  });
});
