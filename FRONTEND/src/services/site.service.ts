import { request } from './http';
import type { MemoryPhoto, SiteFooter, SiteMascot, SiteModule, SiteModules, SiteSection } from '@/types/site.types';

/** GET /api/site/footer — público. */
export function getFooter(): Promise<SiteFooter> {
  return request<SiteFooter>({ url: '/site/footer' });
}

/** PUT /api/site/footer — requiere settings.update (superadministrador). */
export function updateFooter(footer: SiteFooter): Promise<SiteFooter> {
  return request<SiteFooter>({ method: 'PUT', url: '/site/footer', data: footer });
}

/** GET /api/site/modules — público; secciones de todas las páginas, ya ordenadas. */
export function getSiteModules(): Promise<SiteModules> {
  return request<SiteModules>({ url: '/site/modules' });
}

/** PUT /api/site/modules/:module — requiere settings.update. */
export function updateSiteModule(module: SiteModule, sections: SiteSection[]): Promise<SiteSection[]> {
  return request<SiteSection[]>({ method: 'PUT', url: `/site/modules/${module}`, data: { sections } });
}

/** DELETE /api/site/modules/:module — vuelve al contenido de fábrica. */
export function resetSiteModule(module: SiteModule): Promise<SiteSection[]> {
  return request<SiteSection[]>({ method: 'DELETE', url: `/site/modules/${module}` });
}

/** GET /api/site/memories — público; fotos de «Recuerdos» en su orden. */
export function getMemories(): Promise<MemoryPhoto[]> {
  return request<MemoryPhoto[]>({ url: '/site/memories' });
}

/** PUT /api/site/memories — requiere settings.update; reemplaza la galería completa. */
export function updateMemories(photos: MemoryPhoto[]): Promise<MemoryPhoto[]> {
  return request<MemoryPhoto[]>({ method: 'PUT', url: '/site/memories', data: { photos } });
}

/** GET /api/site/mascot — público. */
export function getMascot(): Promise<SiteMascot> {
  return request<SiteMascot>({ url: '/site/mascot' });
}

/** PUT /api/site/mascot — requiere settings.update; los GIF que se quitan de la lista se borran. */
export function updateMascot(mascot: SiteMascot): Promise<SiteMascot> {
  return request<SiteMascot>({ method: 'PUT', url: '/site/mascot', data: mascot });
}
