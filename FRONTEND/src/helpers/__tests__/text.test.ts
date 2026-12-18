import { describe, expect, it } from 'vitest';
import { includesText } from '../text';

describe('includesText', () => {
  it('ignora tildes y mayúsculas en ambos lados', () => {
    expect(includesText(' CALCULO ', 'Cálculo Diferencial')).toBe(true);
    expect(includesText('cálculo', 'CALCULO')).toBe(true);
    expect(includesText('física', 'Álgebra', undefined)).toBe(false);
  });

  it('una búsqueda vacía coincide con todo', () => {
    expect(includesText('  ', undefined)).toBe(true);
  });
});
