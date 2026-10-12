import type { ListParams, Paginated } from '@/types/api.types';
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserAccount,
  UserFilters,
} from '@/types/security.types';
import { request } from './http';
import { withMock } from './mockGate';
import { usersMock } from '@/mocks/handlers/users';

export type ListUsersParams = ListParams & UserFilters;

/** GET /api/users?page&limit&search&sortBy&sortDir&status&roleId */
export function listUsers(params: ListUsersParams = {}): Promise<Paginated<UserAccount>> {
  return withMock(
    () => request<Paginated<UserAccount>>({ method: 'GET', url: '/users', params }),
    () => usersMock.list(params)
  );
}

/** GET /api/users/:id */
export function getUser(id: string): Promise<UserAccount> {
  return withMock(
    () => request<UserAccount>({ method: 'GET', url: `/users/${id}` }),
    () => usersMock.get(id)
  );
}

/** POST /api/users */
export function createUser(payload: CreateUserPayload): Promise<UserAccount> {
  return withMock(
    () => request<UserAccount>({ method: 'POST', url: '/users', data: payload }),
    () => usersMock.create(payload)
  );
}

/** PATCH /api/users/:id */
export function updateUser(id: string, payload: UpdateUserPayload): Promise<UserAccount> {
  return withMock(
    () => request<UserAccount>({ method: 'PATCH', url: `/users/${id}`, data: payload }),
    () => usersMock.update(id, payload)
  );
}

/** DELETE /api/users/:id — 403 si la cuenta es superadministradora. */
export function deleteUser(id: string): Promise<void> {
  return withMock(
    () => request<void>({ method: 'DELETE', url: `/users/${id}` }),
    () => usersMock.remove(id)
  );
}
