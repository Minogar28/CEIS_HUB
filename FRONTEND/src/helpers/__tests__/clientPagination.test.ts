import { describe, expect, it } from 'vitest';
import { paginate } from '@/hooks/useClientPagination';

describe('paginate', () => {
  const items = Array.from({ length: 23 }, (_, i) => i + 1);

  it('corta la página y calcula el total de páginas', () => {
    expect(paginate(items, 1, 10)).toMatchObject({ page: 1, totalPages: 3, total: 23, pageItems: items.slice(0, 10) });
    expect(paginate(items, 3, 10).pageItems).toEqual([21, 22, 23]);
  });

  it('ajusta páginas fuera de rango', () => {
    expect(paginate(items, 9, 10).page).toBe(3);
    expect(paginate(items, 0, 10).page).toBe(1);
    expect(paginate([], 4, 10)).toMatchObject({ page: 1, totalPages: 1, pageItems: [] });
  });
});
