import type { ListParams, Paginated } from '@/types/api.types';
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserAccount,
  UserFilters,
} from '@/types/security.types';
import { request } from './http';

export type ListUsersParams = ListParams & UserFilters;

/** GET /api/users?page&limit&search&sortBy&sortDir&status&roleId */
export function listUsers(params: ListUsersParams = {}): Promise<Paginated<UserAccount>> {
  return request<Paginated<UserAccount>>({ method: 'GET', url: '/users', params });
}

/** GET /api/users/:id */
export function getUser(id: string): Promise<UserAccount> {
  return request<UserAccount>({ method: 'GET', url: `/users/${id}` });
}

/** POST /api/users */
export function createUser(payload: CreateUserPayload): Promise<UserAccount> {
  return request<UserAccount>({ method: 'POST', url: '/users', data: payload });
}

/** PATCH /api/users/:id */
export function updateUser(id: string, payload: UpdateUserPayload): Promise<UserAccount> {
  return request<UserAccount>({ method: 'PATCH', url: `/users/${id}`, data: payload });
}

/** DELETE /api/users/:id — 403 si la cuenta es superadministradora. */
export function deleteUser(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/users/${id}` });
}
