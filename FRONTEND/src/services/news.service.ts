import type { ListParams, Paginated } from '@/types/api.types';
import type { NewsArticle, NewsCategory, NewsPayload } from '@/types/news.types';
import { request } from './http';

export type ListNewsParams = ListParams & {
  category?: NewsCategory | 'all';
  featured?: boolean;
  /** AAAA-MM-DD, ambos incluidos (fecha de publicación). */
  from?: string;
  to?: string;
};

/** GET /api/news — público. Destacadas primero y luego las más recientes. */
export function listNews(params: ListNewsParams = {}): Promise<Paginated<NewsArticle>> {
  return request<Paginated<NewsArticle>>({ method: 'GET', url: '/news', params });
}

/** GET /api/news/:idOrSlug — público. */
export function getNews(idOrSlug: string): Promise<NewsArticle> {
  return request<NewsArticle>({ method: 'GET', url: `/news/${idOrSlug}` });
}

/** POST /api/news — requiere news.create */
export function createNews(payload: NewsPayload): Promise<NewsArticle> {
  return request<NewsArticle>({ method: 'POST', url: '/news', data: payload });
}

/** PATCH /api/news/:id — requiere news.update */
export function updateNews(id: string, payload: Partial<NewsPayload>): Promise<NewsArticle> {
  return request<NewsArticle>({ method: 'PATCH', url: `/news/${id}`, data: payload });
}

/** DELETE /api/news/:id — requiere news.delete */
export function deleteNews(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/news/${id}` });
}
