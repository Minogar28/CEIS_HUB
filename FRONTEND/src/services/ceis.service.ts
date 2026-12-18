import type { BoardMember, BoardPeriod, CurrentBoard, SemesterRepresentative } from '@/types/ceis.types';
import { request } from './http';

/** El orden lo asigna el backend si no se envía. */
export type CreateBoardMemberPayload = Omit<BoardMember, 'id' | 'order' | 'hasAccount' | 'accountCreated'> & { order?: number };
export type UpdateBoardMemberPayload = Partial<CreateBoardMemberPayload>;
export type BoardPeriodPayload = Omit<BoardPeriod, 'id' | 'membersCount' | 'representativesCount'>;
export type RepresentativePayload = Omit<SemesterRepresentative, 'id' | 'periodId' | 'email' | 'photo' | 'hasAccount' | 'accountCreated'> & {
  periodId?: string;
  email: string;
  photo: string;
};

interface PeriodQuery {
  periodId?: string;
  includeInactive?: boolean;
}

/** GET /api/ceis/board-periods/current — público */
export function getCurrentBoard(): Promise<CurrentBoard> {
  return request<CurrentBoard>({ url: '/ceis/board-periods/current' });
}

/** GET /api/ceis/board-periods — requiere ceis_members.read */
export function listBoardPeriods(): Promise<BoardPeriod[]> {
  return request<BoardPeriod[]>({ url: '/ceis/board-periods' });
}

export function createBoardPeriod(payload: BoardPeriodPayload): Promise<BoardPeriod> {
  return request<BoardPeriod>({ method: 'POST', url: '/ceis/board-periods', data: payload });
}

export function updateBoardPeriod(id: string, payload: Partial<BoardPeriodPayload>): Promise<BoardPeriod> {
  return request<BoardPeriod>({ method: 'PATCH', url: `/ceis/board-periods/${id}`, data: payload });
}

/** Borra también sus integrantes y representantes. */
export function deleteBoardPeriod(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/ceis/board-periods/${id}` });
}

/** GET /api/ceis/board-members — sin periodId = periodo vigente; público solo ve activos. */
export function listBoardMembers(params: PeriodQuery = {}): Promise<BoardMember[]> {
  return request<BoardMember[]>({ method: 'GET', url: '/ceis/board-members', params });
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
export function updateBoardMember(id: string, payload: UpdateBoardMemberPayload): Promise<BoardMember> {
  return request<BoardMember>({ method: 'PATCH', url: `/ceis/board-members/${id}`, data: payload });
}

/** DELETE /api/ceis/board-members/:id — requiere ceis_members.delete */
export function deleteBoardMember(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/ceis/board-members/${id}` });
}

export function listRepresentatives(params: PeriodQuery = {}): Promise<SemesterRepresentative[]> {
  return request<SemesterRepresentative[]>({ url: '/ceis/semester-representatives', params });
}

export function createRepresentative(payload: RepresentativePayload): Promise<SemesterRepresentative> {
  return request<SemesterRepresentative>({ method: 'POST', url: '/ceis/semester-representatives', data: payload });
}

export function updateRepresentative(id: string, payload: Partial<RepresentativePayload>): Promise<SemesterRepresentative> {
  return request<SemesterRepresentative>({ method: 'PATCH', url: `/ceis/semester-representatives/${id}`, data: payload });
}

export function deleteRepresentative(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/ceis/semester-representatives/${id}` });
}
