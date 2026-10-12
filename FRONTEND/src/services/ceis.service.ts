import type { BoardMember } from '@/types/ceis.types';
import { request } from './http';
import { withMock } from './mockGate';
import {
  ceisMock,
  type CreateBoardMemberPayload,
  type UpdateBoardMemberPayload,
} from '@/mocks/handlers/ceis';

export type { CreateBoardMemberPayload, UpdateBoardMemberPayload };

/** GET /api/ceis/board-members — requiere ceis_members.read */
export function listBoardMembers(): Promise<BoardMember[]> {
  return withMock(
    () => request<BoardMember[]>({ method: 'GET', url: '/ceis/board-members' }),
    () => ceisMock.listBoardMembers()
  );
}

/** GET /api/ceis/board-members/:id — requiere ceis_members.read */
export function getBoardMember(id: string): Promise<BoardMember> {
  return withMock(
    () => request<BoardMember>({ method: 'GET', url: `/ceis/board-members/${id}` }),
    () => ceisMock.getBoardMember(id)
  );
}

/** POST /api/ceis/board-members — requiere ceis_members.create */
export function createBoardMember(payload: CreateBoardMemberPayload): Promise<BoardMember> {
  return withMock(
    () => request<BoardMember>({ method: 'POST', url: '/ceis/board-members', data: payload }),
    () => ceisMock.createBoardMember(payload)
  );
}

/** PATCH /api/ceis/board-members/:id — requiere ceis_members.update */
export function updateBoardMember(
  id: string,
  payload: UpdateBoardMemberPayload
): Promise<BoardMember> {
  return withMock(
    () => request<BoardMember>({ method: 'PATCH', url: `/ceis/board-members/${id}`, data: payload }),
    () => ceisMock.updateBoardMember(id, payload)
  );
}

/** DELETE /api/ceis/board-members/:id — requiere ceis_members.delete */
export function deleteBoardMember(id: string): Promise<void> {
  return withMock(
    () => request<void>({ method: 'DELETE', url: `/ceis/board-members/${id}` }),
    () => ceisMock.removeBoardMember(id)
  );
}
