import { request } from './http';
import type { SiteFooter } from '@/types/site.types';

/** GET /api/site/footer — público. */
export function getFooter(): Promise<SiteFooter> {
  return request<SiteFooter>({ url: '/site/footer' });
}

/** PUT /api/site/footer — requiere settings.update (superadministrador). */
export function updateFooter(footer: SiteFooter): Promise<SiteFooter> {
  return request<SiteFooter>({ method: 'PUT', url: '/site/footer', data: footer });
}
