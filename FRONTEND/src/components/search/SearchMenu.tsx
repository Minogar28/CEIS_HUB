import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { SEARCH_INPUT_ID, useSiteSearch, type SearchResultItem } from './useSiteSearch';

interface SearchMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** En celulares el campo desaparece al cerrar: Escape lleva el foco aquí. */
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

/**
 * Buscador del sitio: se escribe en la barra y los resultados salen en un menú debajo.
 * En celulares, donde el campo no cabe en la barra, aparece bajo ella al abrirlo.
 * Va dentro del header, que es su referencia de posición en ese caso.
 */
export const SearchMenu: React.FC<SearchMenuProps> = ({ open, onOpenChange, returnFocusRef }) => {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const { results, isLoading } = useSiteSearch(open, query);
  const active = Math.min(selected, Math.max(results.length - 1, 0));

  // Antes de pintar: el teclado del celular solo se abre si el foco llega con el toque
  useLayoutEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) onOpenChange(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) document.getElementById(`${SEARCH_INPUT_ID}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const go = (item: SearchResultItem) => {
    setQuery('');
    setSelected(0);
    onOpenChange(false);
    navigate(item.path);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      onOpenChange(false);
      if (window.matchMedia('(max-width: 767px)').matches) returnFocusRef.current?.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return onOpenChange(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      if (results.length) setSelected((active + step + results.length) % results.length);
    } else if (e.key === 'Enter' && open && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <div
      ref={ref}
      role="search"
      className={cn('md:relative md:inset-auto md:mt-0 md:block', open ? 'absolute inset-x-4 top-full z-50 mt-2' : 'hidden')}
    >
      <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-fg-muted md:top-2.5" aria-hidden />
      <input
        ref={inputRef}
        id={SEARCH_INPUT_ID}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-label="Buscar en CEIS HUB"
        aria-expanded={open}
        aria-controls="resultados-busqueda"
        aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${SEARCH_INPUT_ID}-${active}` : undefined}
        placeholder="Buscar…"
        value={query}
        onClick={() => onOpenChange(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelected(0);
          onOpenChange(true);
        }}
        onKeyDown={onKeyDown}
        className="h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-base text-fg transition-colors placeholder:text-fg-muted hover:border-ceis-primary/40 focus:border-ceis-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/30 md:h-9 md:w-44 md:text-sm xl:w-56"
      />

      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 rounded-xl border border-border bg-surface p-1.5 animate-menu-in md:left-auto md:w-80">
          <div id="resultados-busqueda" role="listbox" aria-label="Resultados de búsqueda" className="max-h-[min(20rem,60dvh)] overflow-y-auto">
            {results.map((item, index) => (
              <div
                key={item.id}
                id={`${SEARCH_INPUT_ID}-${index}`}
                role="option"
                aria-selected={index === active}
                onClick={() => go(item)}
                onMouseMove={() => setSelected(index)}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-fg',
                  index === active && 'bg-surface-3'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden />
                <span className="min-w-0 flex-1 truncate" title={item.title}>{item.title}</span>
                {item.category !== 'navigation' && <span className="shrink-0 text-xs font-normal text-fg-muted">{item.categoryLabel}</span>}
              </div>
            ))}
          </div>
          <p role="status" className={results.length ? 'sr-only' : 'px-3 py-2.5 text-sm text-fg-muted'}>
            {results.length ? `${results.length} resultados` : isLoading ? 'Buscando…' : `Sin resultados para «${query.trim()}»`}
          </p>
        </div>
      )}
    </div>
  );
};
