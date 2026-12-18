import { useState } from 'react';

export interface ClientPagination<T> {
  page: number;
  totalPages: number;
  total: number;
  pageItems: T[];
  setPage: (page: number) => void;
}

/** Corte puro de una página; la página pedida se ajusta al rango válido. */
export function paginate<T>(items: T[], requested: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(Math.max(1, requested), totalPages);
  return { page, totalPages, total: items.length, pageItems: items.slice((page - 1) * pageSize, page * pageSize) };
}

/**
 * Pagina en el cliente una lista ya cargada. Cuando cambia `resetKey`
 * (filtros, búsqueda) vuelve a la página 1 sin efectos: la página se guarda
 * junto con la clave que la produjo.
 */
export function useClientPagination<T>(items: T[], pageSize: number, resetKey: string = ''): ClientPagination<T> {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const requested = state.key === resetKey ? state.page : 1;

  return {
    ...paginate(items, requested, pageSize),
    setPage: (next: number) => setState({ page: next, key: resetKey }),
  };
}
