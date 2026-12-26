import { describe, expect, it } from 'vitest';
import { formatDate, formatDateRange, parseDate, slugify, formatShortDate } from '../utils';
import { splitList } from '../formErrors';
import { parseLinks } from '../validations/news.schema';

describe('fechas', () => {
  it('lee AAAA-MM-DD en hora local (no se corre un día en UTC-5)', () => {
    const d = parseDate('2026-08-28');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 7, 28]);
  });

  it('formatea rangos del mismo mes de forma compacta', () => {
    expect(formatDateRange('2026-09-15', '2026-09-19')).toBe(`15 – ${formatDate('2026-09-19')}`);
    expect(formatDateRange('2026-09-04', null)).toBe(formatDate('2026-09-04'));
    expect(formatDateRange('2026-08-31', '2026-09-01')).toContain('–');
  });

  it('formatDate tolera vacíos e inválidos', () => {
    expect(formatDate(undefined)).toBe('-');
    expect(formatDate('no-es-fecha')).toBe('-');
  });
});

describe('texto', () => {
  it('slugify quita tildes y símbolos', () => {
    expect(slugify('Investigación & Desarrollo')).toBe('investigacion-desarrollo');
  });

  it('splitList limpia vacíos y duplicados', () => {
    expect(splitList(' IA, Datos,, IA ')).toEqual(['IA', 'Datos']);
  });

  it('parseLinks separa por la última barra vertical', () => {
    expect(parseLinks('Formulario | https://a.co\n\nGuía | https://b.co/x')).toEqual([
      { label: 'Formulario', url: 'https://a.co' },
      { label: 'Guía', url: 'https://b.co/x' },
    ]);
  });
});

describe('fecha corta', () => {
  it('cabe en una columna estrecha', () => {
    expect(formatShortDate('2026-12-25')).toBe('25 dic 2026');
    expect(formatShortDate(null)).toBe('-');
  });
});
