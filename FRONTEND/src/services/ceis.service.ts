import type { BoardMember } from '@/types/ceis.types';
import { request } from './http';

/** El orden lo asigna el backend si no se envía. */
export type CreateBoardMemberPayload = Omit<BoardMember, 'id' | 'order'> & { order?: number };
export type UpdateBoardMemberPayload = Partial<CreateBoardMemberPayload>;

/** GET /api/ceis/board-members — requiere ceis_members.read */
export function listBoardMembers(): Promise<BoardMember[]> {
  return request<BoardMember[]>({ method: 'GET', url: '/ceis/board-members' });
}

/** GET /api/ceis/board-members/:id — requiere ceis_members.read */
export function getBoardMember(id: string): Promise<BoardMember> {
  return request<BoardMember>({ method: 'GET', url: `/ceis/board-members/${id}` });
}

/** POST /api/ceis/board-members — requiere ceis_members.create */
export function createBoardMember(payload: CreateBoardMemberPayload): Promise<BoardMember> {
  return request<BoardMember>({ method: 'POST', url: '/ceis/board-members', data: payload });
}

/** PATCH /api/ceis/board-members/:id — requiere ceis_members.update */
export function updateBoardMember(
  id: string,
  payload: UpdateBoardMemberPayload
): Promise<BoardMember> {
  return request<BoardMember>({ method: 'PATCH', url: `/ceis/board-members/${id}`, data: payload });
}

/** DELETE /api/ceis/board-members/:id — requiere ceis_members.delete */
export function deleteBoardMember(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/ceis/board-members/${id}` });
}
