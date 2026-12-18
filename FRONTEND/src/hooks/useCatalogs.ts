import { useMemo } from 'react';
import { getCatalogs } from '@/services/catalog.service';
import type { CatalogEntry, CatalogType } from '@/types/catalogs.types';
import { createSharedResource } from './createSharedResource';

/*
 * Áreas, líneas, categorías y tipos, tal como están en la BD: un pedido por pestaña compartido
 * por todo el sitio. Mientras llega, cada catálogo es [].
 */
const catalogs = createSharedResource(getCatalogs);
const EMPTY: CatalogEntry[] = [];

/** Tras editar en el panel: el resto del sitio ve los cambios sin recargar. */
export const refreshCatalogs = (): Promise<void> => catalogs.refresh();

/** Entradas de un catálogo, en su orden. [] mientras cargan. */
export function useCatalog(type: CatalogType): CatalogEntry[] {
  return catalogs.useSelect((value) => value?.[type] ?? EMPTY);
}

/** Opciones para un Select o filtro: valor = nombre (o clave, en las áreas). */
export function useCatalogOptions(type: CatalogType, by: 'name' | 'key' = 'name') {
  const entries = useCatalog(type);
  return useMemo(() => entries.map((e) => ({ value: by === 'key' ? e.key : e.name, label: e.name })), [entries, by]);
}

/** Nombres de un catálogo, en su orden (para chips de filtro). */
export function useCatalogNames(type: CatalogType): string[] {
  const entries = useCatalog(type);
  return useMemo(() => entries.map((e) => e.name), [entries]);
}
