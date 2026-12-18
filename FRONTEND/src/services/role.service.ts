import type { ListParams, Paginated } from '@/types/api.types';
import type { CreateRolePayload, Role, UpdateRolePayload } from '@/types/security.types';
import { request } from './http';

/** GET /api/roles?page&limit&search&sortBy&sortDir */
export function listRoles(params: ListParams = {}): Promise<Paginated<Role>> {
  return request<Paginated<Role>>({ method: 'GET', url: '/roles', params });
}

/** GET /api/roles/all — sin paginar, para poblar selects. */
export function listAllRoles(): Promise<Role[]> {
  return request<Role[]>({ method: 'GET', url: '/roles/all' });
}

/** GET /api/roles/:id */
export function getRole(id: string): Promise<Role> {
  return request<Role>({ method: 'GET', url: `/roles/${id}` });
}

/** POST /api/roles */
export function createRole(payload: CreateRolePayload): Promise<Role> {
  return request<Role>({ method: 'POST', url: '/roles', data: payload });
}

/** PATCH /api/roles/:id */
export function updateRole(id: string, payload: UpdateRolePayload): Promise<Role> {
  return request<Role>({ method: 'PATCH', url: `/roles/${id}`, data: payload });
}

/** DELETE /api/roles/:id — 403 si isSystem, 409 si tiene usuarios asignados. */
export function deleteRole(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/roles/${id}` });
}
