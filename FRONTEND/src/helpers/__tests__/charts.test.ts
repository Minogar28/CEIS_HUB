import { describe, expect, it } from 'vitest';
import { niceMax } from '../charts';

describe('niceMax', () => {
  it('redondea el eje a marcas enteras por encima del máximo', () => {
    expect(niceMax(0, 4)).toBe(4);
    expect(niceMax(3, 4)).toBe(4);
    expect(niceMax(37, 4)).toBe(40);
    expect(niceMax(41, 4)).toBe(80);
    expect(niceMax(1200, 4)).toBe(2000);
  });
});
