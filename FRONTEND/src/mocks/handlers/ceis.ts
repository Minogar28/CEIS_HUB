import type { BoardMember } from '@/types/ceis.types';
import { ApiError } from '@/helpers/apiError';
import { collection, delay, mockId } from '../db';
import { seedBoardMembers } from '../seed';

export const boardMembersCollection = collection<BoardMember>('ceis_board_members', seedBoardMembers);

export type CreateBoardMemberPayload = Omit<BoardMember, 'id'>;
export type UpdateBoardMemberPayload = Partial<CreateBoardMemberPayload>;

function assertValid(payload: Partial<CreateBoardMemberPayload>): void {
  const fields: Record<string, string> = {};
  if (payload.name !== undefined && !payload.name.trim()) {
    fields.name = 'El nombre es obligatorio.';
  }
  if (payload.role !== undefined && !payload.role.trim()) {
    fields.role = 'El cargo es obligatorio.';
  }
  if (payload.email !== undefined && !/^\S+@\S+\.\S+$/.test(payload.email)) {
    fields.email = 'Ingresa un correo válido.';
  }
  if (Object.keys(fields).length > 0) {
    throw new ApiError('Revisa los campos del formulario.', 422, 'VALIDATION_ERROR', fields);
  }
}

export const ceisMock = {
  /** Listado completo sin paginar: la Mesa Directiva es una lista pequeña y estable. */
  async listBoardMembers(): Promise<BoardMember[]> {
    await delay(200);
    return boardMembersCollection.all();
  },

  async getBoardMember(id: string): Promise<BoardMember> {
    await delay(160);
    return boardMembersCollection.findOrFail(id);
  },

  async createBoardMember(payload: CreateBoardMemberPayload): Promise<BoardMember> {
    await delay();
    assertValid(payload);
    return boardMembersCollection.insert({ id: mockId('bm'), ...payload });
  },

  async updateBoardMember(id: string, payload: UpdateBoardMemberPayload): Promise<BoardMember> {
    await delay();
    boardMembersCollection.findOrFail(id);
    assertValid(payload);
    return boardMembersCollection.update(id, payload);
  },

  async removeBoardMember(id: string): Promise<void> {
    await delay();
    boardMembersCollection.findOrFail(id);
    boardMembersCollection.remove(id);
  },
};
