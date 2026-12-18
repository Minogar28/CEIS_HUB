import { request } from './http';
import type { CatalogEntry, CatalogPayload, Catalogs, CatalogType } from '@/types/catalogs.types';

/** GET /api/catalogs — público; todas las entradas agrupadas por tipo. */
export function getCatalogs(): Promise<Catalogs> {
  return request<Catalogs>({ url: '/catalogs' });
}

/** GET /api/catalogs/:type — settings.read; con cuántos registros usan cada entrada. */
export function listCatalog(type: CatalogType): Promise<CatalogEntry[]> {
  return request<CatalogEntry[]>({ url: `/catalogs/${type}` });
}

/** POST /api/catalogs/:type — settings.update. */
export function createCatalogEntry(type: CatalogType, data: CatalogPayload): Promise<CatalogEntry> {
  return request<CatalogEntry>({ method: 'POST', url: `/catalogs/${type}`, data });
}

/** PATCH /api/catalogs/:type/:id — renombrar también actualiza los registros que la usan. */
export function updateCatalogEntry(type: CatalogType, id: string, data: CatalogPayload): Promise<CatalogEntry> {
  return request<CatalogEntry>({ method: 'PATCH', url: `/catalogs/${type}/${id}`, data });
}

/** DELETE /api/catalogs/:type/:id — 409 si está en uso. */
export function deleteCatalogEntry(type: CatalogType, id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/catalogs/${type}/${id}` });
}
