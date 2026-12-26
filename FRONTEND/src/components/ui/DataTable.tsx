import React, { useRef } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { tableState } from '@/helpers/tableState';
import { useOverflow } from '@/hooks/useOverflow';
import { Skeleton } from './Skeleton';
import { TableMessage, type TableMessageProps } from './TableMessage';
import './DataTable.css';

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: string;
  direction: SortDirection;
}

export interface Column<T> {
  /** Identificador de la columna; se envía al backend como `sortBy` si es ordenable. `actions` es la de botones. */
  key: string;
  header: React.ReactNode;
  render: (row: T) => React.ReactNode;
  sortable?: boolean;
  /** Clases para la celda (ancho, alineación…). */
  className?: string;
  /** Oculta la columna en móvil. */
  hideOnMobile?: boolean;
  /** Cifras: se alinean a la derecha para compararlas. */
  numeric?: boolean;
  /** La que identifica la fila (en móvil la encabeza, sin recortes). Por defecto, la primera. */
  primary?: boolean;
}

export interface DataTableProps<T> extends Omit<TableMessageProps, 'state'> {
  /** Nombre accesible de la tabla. */
  label: string;
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  /** Hay búsqueda o filtros puestos: cambia el mensaje de «sin filas». */
  isFiltered?: boolean;
  /** Ordenamiento controlado; la página decide si ordena en cliente o pide al backend. */
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  onRowClick?: (row: T) => void;
  /** Normalmente <TableToolbar />: búsqueda y un único icono de filtros. */
  toolbar?: React.ReactNode;
  /** <Pagination />, siempre visible salvo que la carga haya fallado. */
  footer?: React.ReactNode;
  className?: string;
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

export function DataTable<T>({
  label,
  columns,
  data,
  rowKey,
  isLoading = false,
  isFiltered = false,
  sort,
  onSortChange,
  onRowClick,
  toolbar,
  footer,
  className,
  ...message
}: DataTableProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const overflows = useOverflow(scrollRef);
  const state = tableState({ isLoading, hasError: Boolean(message.error), count: data.length, isFiltered });
  const primaryKey = (columns.find((col) => col.primary) ?? columns[0])?.key;

  const handleSort = (col: Column<T>) => {
    if (!col.sortable || !onSortChange) return;
    const direction: SortDirection = sort?.field === col.key && sort.direction === 'asc' ? 'desc' : 'asc';
    onSortChange({ field: col.key, direction });
  };

  // Los `data-*` mandan en la vista apilada del móvil (DataTable.css · .ceis-table)
  const cellProps = (col: Column<T>) => ({
    'data-primary': col.key === primaryKey || undefined,
    'data-actions': col.key === 'actions' || undefined,
    'data-label': col.key !== primaryKey && col.key !== 'actions' && typeof col.header === 'string' ? col.header : undefined,
    className: cn('px-4 py-3.5 text-fg align-middle', col.numeric && 'md:text-right tabular-nums', col.hideOnMobile && 'max-md:!hidden', col.className),
  });

  return (
    <div className={cn('bg-surface border border-border rounded-2xl flex flex-col', className)}>
      {toolbar && <div className="p-4 border-b border-border">{toolbar}</div>}

      {/* Sin overflow-hidden en el marco: recortaría el panel de filtros */}
      <div
        ref={scrollRef}
        role={overflows ? 'region' : undefined}
        aria-label={overflows ? `${label} (se desplaza en horizontal)` : undefined}
        tabIndex={overflows ? 0 : undefined}
        className="overflow-x-auto first:rounded-t-2xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary"
      >
        {/* Los roles explícitos conservan la semántica de tabla cuando en móvil se apila */}
        <table role="table" aria-label={label} className="ceis-table w-full text-sm border-collapse">
          <thead role="rowgroup">
            <tr role="row" className="bg-surface-2 border-b border-border">
              {columns.map((col) => {
                const sortable = Boolean(col.sortable && onSortChange);
                const direction = sort?.field === col.key ? sort.direction : null;
                return (
                  <th
                    key={col.key}
                    role="columnheader"
                    scope="col"
                    aria-sort={sortable ? (direction ? ARIA_SORT[direction] : 'none') : undefined}
                    data-sortable={sortable || undefined}
                    data-actions={col.key === 'actions' || undefined}
                    className={cn(
                      'text-left px-4 py-3 text-[13px] font-semibold text-fg-muted whitespace-nowrap',
                      col.numeric && 'md:text-right',
                      col.hideOnMobile && 'max-md:!hidden',
                      col.className
                    )}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className="inline-flex min-h-6 items-center gap-1.5 hover:text-fg transition-colors cursor-pointer"
                      >
                        {col.header}
                        {!direction ? (
                          <ChevronsUpDown className="w-3 h-3 opacity-50" aria-hidden />
                        ) : direction === 'asc' ? (
                          <ArrowUp className="w-3 h-3 text-ceis-primary" aria-hidden />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-ceis-primary" aria-hidden />
                        )}
                      </button>
                    ) : col.key === 'actions' ? (
                      <span className="sr-only">Acciones</span>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody role="rowgroup">
            {state === 'loading' &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`sk-${i}`} role="row" className="border-b border-border last:border-0">
                  {columns.map((col) => (
                    <td key={col.key} role="cell" {...cellProps(col)}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))}

            {state === 'rows' &&
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  role="row"
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn('border-b border-border last:border-0 transition-colors hover:bg-surface-2', onRowClick && 'cursor-pointer')}
                >
                  {columns.map((col) => (
                    <td key={col.key} role="cell" {...cellProps(col)}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <TableMessage state={state} {...message} />

      {footer && state !== 'error' && <div className="p-4 border-t border-border">{footer}</div>}
    </div>
  );
}

export default DataTable;
