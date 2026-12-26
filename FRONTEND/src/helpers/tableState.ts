export type TableViewState = 'loading' | 'error' | 'filtered' | 'empty' | 'rows';

/** Qué muestra una tabla: un fallo del servidor nunca se presenta como «no hay datos». */
export function tableState(input: { isLoading: boolean; hasError: boolean; count: number; isFiltered: boolean }): TableViewState {
  if (input.isLoading) return 'loading';
  if (input.hasError) return 'error';
  if (input.count > 0) return 'rows';
  return input.isFiltered ? 'filtered' : 'empty';
}

const NOT_FILTERS = new Set(['page', 'limit', 'sortBy', 'sortDir']);
/** Se vacían; el resto de filtros tiene la opción «all». */
const EMPTY_WHEN_CLEARED = new Set(['search', 'from', 'to']);

const filterEntries = (params: object) =>
  Object.entries(params).filter(([key, value]) => !NOT_FILTERS.has(key) && value !== undefined && value !== '' && value !== 'all');

export const hasActiveFilters = (params: object): boolean => filterEntries(params).length > 0;

/** Parche que deja sin efecto los filtros aplicados. */
export function clearedFilters(params: object): Record<string, string> {
  return Object.fromEntries(
    Object.keys(params)
      .filter((key) => !NOT_FILTERS.has(key) && (params as Record<string, unknown>)[key] !== undefined)
      .map((key) => [key, EMPTY_WHEN_CLEARED.has(key) ? '' : 'all'])
  );
}
