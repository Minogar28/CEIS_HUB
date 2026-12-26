import { describe, expect, it } from 'vitest';
import { createLayerStack } from '@/helpers/layerStack';
import { nextTrapIndex } from '@/helpers/focusTrap';

describe('pila de capas', () => {
  it('la capa de arriba es la última abierta y, al cerrarla, vuelve la anterior', () => {
    const stack = createLayerStack<string>();
    stack.push('modal');
    const closeFilters = stack.push('filtros');
    expect(stack.top()).toBe('filtros');
    closeFilters();
    expect(stack.top()).toBe('modal');
  });

  it('cerrar una capa intermedia no quita la de arriba, y cerrarla dos veces no quita otra', () => {
    const stack = createLayerStack<string>();
    const closeFirst = stack.push('primera');
    stack.push('segunda');
    closeFirst();
    closeFirst();
    expect(stack.top()).toBe('segunda');
    expect(stack.size()).toBe(1);
  });
});

describe('ciclo de Tab dentro de un diálogo', () => {
  it('pasa del último al primero y del primero al último', () => {
    expect(nextTrapIndex(3, 2, false)).toBe(0);
    expect(nextTrapIndex(3, 0, true)).toBe(2);
  });

  it('si el foco no está dentro, entra por el extremo que corresponde', () => {
    expect(nextTrapIndex(3, -1, false)).toBe(0);
    expect(nextTrapIndex(3, -1, true)).toBe(2);
  });

  it('sin nada enfocable no hay destino', () => {
    expect(nextTrapIndex(0, -1, false)).toBe(-1);
  });
});
