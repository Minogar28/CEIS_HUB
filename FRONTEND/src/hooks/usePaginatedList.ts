import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import type { ListParams, Paginated } from '@/types/api.types';
import type { SortState } from '@/components/ui/DataTable';
import { ApiError, toApiError } from '@/helpers/apiError';
import { clearedFilters, hasActiveFilters } from '@/helpers/tableState';

const DEFAULT_LIMIT = 10;

interface ListState<T> {
  /** Clave de la petición que produjo estos datos. */
  key: string;
  items: T[];
  total: number;
  totalPages: number;
  error: ApiError | null;
}

export interface UsePaginatedListResult<T, P> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  error: ApiError | null;
  params: P;
  /** Hay búsqueda o filtros puestos (paginar y ordenar no cuentan). */
  isFiltered: boolean;
  clearFilters: () => void;
  /** Cambia filtros o búsqueda; vuelve a la página 1. */
  setParams: (patch: Partial<P>) => void;
  setPage: (page: number) => void;
  sort: SortState | null;
  setSort: (sort: SortState) => void;
  /** Vuelve a pedir la página actual (tras crear, editar o eliminar). */
  refresh: () => void;
}

const EMPTY: Omit<ListState<never>, 'key'> = {
  items: [],
  total: 0,
  totalPages: 1,
  error: null,
};

/**
 * Listado paginado contra el servidor: búsqueda, orden y filtros viajan como
 * query params, tal como los recibirá el backend.
 *
 * El estado de carga se deriva de la clave de la petición, así el efecto no
 * llama a setState de forma síncrona.
 */
export function usePaginatedList<T, P extends ListParams>(
  fetcher: (params: P) => Promise<Paginated<T>>,
  initialParams: P
): UsePaginatedListResult<T, P> {
  const [params, setParamsState] = useState<P>({ limit: DEFAULT_LIMIT, page: 1, ...initialParams });
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState<ListState<T>>({ key: '', ...EMPTY });

  const key = `${JSON.stringify(params)}|${reloadToken}`;

  // La identidad de la petición es `key`; el fetcher y los parámetros se leen al dispararse
  const fetchPage = useEffectEvent(() => fetcher(params));

  useEffect(() => {
    let cancelled = false;

    fetchPage()
      .then((result) => {
        if (cancelled) return;
        setState({
          key,
          items: result.data,
          total: result.total,
          totalPages: result.totalPages,
          error: null,
        });
      })
      .catch((error) => {
        if (cancelled) return;
        // Cada vista lo muestra donde iban los datos, con su botón de reintento
        setState({ key, ...EMPTY, error: toApiError(error) });
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  const setParams = useCallback((patch: Partial<P>) => {
    // Cualquier cambio de filtro invalida la página actual
    setParamsState((prev) => ({ ...prev, page: 1, ...patch }));
  }, []);

  const setPage = useCallback((page: number) => {
    setParamsState((prev) => ({ ...prev, page }));
  }, []);

  const setSort = useCallback((sort: SortState) => {
    setParamsState((prev) => ({ ...prev, sortBy: sort.field, sortDir: sort.direction, page: 1 }));
  }, []);

  const sort: SortState | null = params.sortBy
    ? { field: params.sortBy, direction: params.sortDir ?? 'asc' }
    : null;

  return {
    isFiltered: hasActiveFilters(params),
    clearFilters: () => setParams(clearedFilters(params) as Partial<P>),
    items: state.items,
    total: state.total,
    page: params.page ?? 1,
    totalPages: state.totalPages,
    isLoading: state.key !== key,
    error: state.error,
    params,
    setParams,
    setPage,
    sort,
    setSort,
    refresh: useCallback(() => setReloadToken((n) => n + 1), []),
  };
}

/** Lo que `DataTable` necesita de un listado paginado, para que ninguna tabla olvide el error o los filtros. */
export const tableProps = <T, P>(list: UsePaginatedListResult<T, P>) => ({
  data: list.items,
  isLoading: list.isLoading,
  error: list.error,
  onRetry: list.refresh,
  isFiltered: list.isFiltered,
  onClearFilters: list.clearFilters,
  sort: list.sort,
  onSortChange: list.setSort,
});
