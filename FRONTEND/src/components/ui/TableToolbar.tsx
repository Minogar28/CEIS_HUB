import React from 'react';
import { Search, X } from 'lucide-react';
import { FilterMenu, type TableFilter } from './FilterMenu';
import { Input } from './Input';

export interface TableToolbarProps {
  search?: { value: string; onChange: (value: string) => void; placeholder: string; /** Nombre accesible; por defecto "Buscar". */ label?: string };
  filters?: TableFilter[];
  /** Controles extra junto al filtro, p. ej. el cambio de vista. */
  children?: React.ReactNode;
}

/** Barra única de las tablas: búsqueda a la izquierda y un icono de filtros a la derecha. */
export const TableToolbar: React.FC<TableToolbarProps> = ({ search, filters, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    {search && (
      <div className="min-w-0 flex-1 basis-56 sm:max-w-sm">
        <Input
          aria-label={search.label ?? 'Buscar'}
          placeholder={search.placeholder}
          leftIcon={<Search className="w-4 h-4" />}
          value={search.value}
          onChange={(e) => search.onChange(e.target.value)}
          rightIcon={
            search.value ? (
              <button type="button" onClick={() => search.onChange('')} aria-label="Limpiar búsqueda" className="hover:text-fg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            ) : undefined
          }
        />
      </div>
    )}
    {(children || (filters && filters.length > 0)) && (
      <div className="ml-auto flex shrink-0 items-center gap-2">
        {children}
        {filters && filters.length > 0 && <FilterMenu filters={filters} />}
      </div>
    )}
  </div>
);

export default TableToolbar;
