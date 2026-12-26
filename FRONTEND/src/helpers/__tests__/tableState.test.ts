import { describe, expect, it } from 'vitest';
import { clearedFilters, hasActiveFilters, tableState } from '@/helpers/tableState';

const base = { isLoading: false, hasError: false, count: 0, isFiltered: false };

describe('estado de una tabla', () => {
  it('un fallo nunca se presenta como lista vacía', () => {
    expect(tableState({ ...base, hasError: true })).toBe('error');
    expect(tableState({ ...base, hasError: true, isFiltered: true })).toBe('error');
  });

  it('distingue «aún no hay nada» de «nada coincide»', () => {
    expect(tableState(base)).toBe('empty');
    expect(tableState({ ...base, isFiltered: true })).toBe('filtered');
  });

  it('cargando gana y con filas se muestran', () => {
    expect(tableState({ ...base, isLoading: true, hasError: true })).toBe('loading');
    expect(tableState({ ...base, count: 2 })).toBe('rows');
  });
});

describe('filtros de un listado paginado', () => {
  const idle = { page: 2, limit: 10, sortBy: 'name', sortDir: 'asc', status: 'all', search: '', from: undefined };

  it('paginar y ordenar no cuenta como filtrar', () => {
    expect(hasActiveFilters(idle)).toBe(false);
    expect(hasActiveFilters({ ...idle, status: 'nuevo' })).toBe(true);
    expect(hasActiveFilters({ ...idle, search: 'ana' })).toBe(true);
  });

  it('limpiar deja la búsqueda y las fechas vacías y el resto en «all»', () => {
    expect(clearedFilters({ ...idle, search: 'ana', status: 'nuevo', from: '2026-01-01' })).toEqual({
      search: '',
      status: 'all',
      from: '',
    });
  });
});
