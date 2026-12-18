import { request } from './http';
import type { ReactionSummary, ReactionType } from '@/types/reactions.types';

/** GET /api/reactions/:type?ids= — público; con sesión trae lo que marcó el usuario. */
export function getReactions(type: ReactionType, ids: string[]): Promise<ReactionSummary[]> {
  return request<ReactionSummary[]>({
    url: `/reactions/${type}`,
    params: { ids: ids.join(',') },
  });
}

/** PUT /api/reactions/:type/:id/like — requiere sesión. */
export function setLike(type: ReactionType, id: string, liked: boolean): Promise<ReactionSummary> {
  return request<ReactionSummary>({
    method: 'PUT',
    url: `/reactions/${type}/${id}/like`,
    data: { liked },
  });
}

/** PUT /api/reactions/:type/:id/rating — requiere sesión; 0 quita la calificación. Solo eventos finalizados. */
export function setRating(type: ReactionType, id: string, value: number): Promise<ReactionSummary> {
  return request<ReactionSummary>({
    method: 'PUT',
    url: `/reactions/${type}/${id}/rating`,
    data: { value },
  });
}
