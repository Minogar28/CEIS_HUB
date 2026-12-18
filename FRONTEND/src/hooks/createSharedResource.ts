import { useSyncExternalStore } from 'react';

export interface SharedResource<T> {
  /** Valor actual; `null` mientras llega la primera respuesta. Pide los datos al primer uso. */
  use: () => T | null;
  /** Lee una parte del valor (con el mismo pedido único). */
  useSelect: <R>(select: (value: T | null) => R) => R;
  /** Publica un valor nuevo (tras guardar en el panel) sin volver a pedirlo. */
  set: (next: T) => void;
  /** Lo vuelve a pedir al servidor y lo publica. */
  refresh: () => Promise<void>;
  /** Valor actual fuera de React. */
  get: () => T | null;
}

/**
 * Dato del servidor compartido por toda la pestaña (pie, contenido de las páginas, catálogos):
 * un solo pedido, sin importar cuántos componentes lo lean, y si falla se reintenta cuando
 * otro componente lo vuelva a usar.
 */
export function createSharedResource<T>(fetcher: () => Promise<T>): SharedResource<T> {
  let current: T | null = null;
  let requested = false;
  const listeners = new Set<() => void>();

  const set = (next: T) => {
    current = next;
    listeners.forEach((notify) => notify());
  };

  const refresh = () => {
    requested = true;
    return fetcher()
      .then(set)
      .catch(() => {
        requested = false;
      });
  };

  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    if (!requested) void refresh();
    return () => listeners.delete(notify);
  };

  const get = () => current;
  const useSelect = <R,>(select: (value: T | null) => R): R => useSyncExternalStore(subscribe, () => select(current));

  return { use: () => useSyncExternalStore(subscribe, get), useSelect, set, refresh, get };
}
