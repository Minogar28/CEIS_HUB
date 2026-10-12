import type { ListParams, Paginated } from '@/types/api.types';
import type { CreateRolePayload, Role, UpdateRolePayload } from '@/types/security.types';
import { request } from './http';
import { withMock } from './mockGate';
import { rolesMock } from '@/mocks/handlers/roles';

/** GET /api/roles?page&limit&search&sortBy&sortDir */
export function listRoles(params: ListParams = {}): Promise<Paginated<Role>> {
  return withMock(
    () => request<Paginated<Role>>({ method: 'GET', url: '/roles', params }),
    () => rolesMock.list(params)
  );
}

/** GET /api/roles/all — sin paginar, para poblar selects. */
export function listAllRoles(): Promise<Role[]> {
  return withMock(
    () => request<Role[]>({ method: 'GET', url: '/roles/all' }),
    () => rolesMock.listAll()
  );
}

/** GET /api/roles/:id */
export function getRole(id: string): Promise<Role> {
  return withMock(
    () => request<Role>({ method: 'GET', url: `/roles/${id}` }),
    () => rolesMock.get(id)
  );
}

/** POST /api/roles */
export function createRole(payload: CreateRolePayload): Promise<Role> {
  return withMock(
    () => request<Role>({ method: 'POST', url: '/roles', data: payload }),
    () => rolesMock.create(payload)
  );
}

/** PATCH /api/roles/:id */
export function updateRole(id: string, payload: UpdateRolePayload): Promise<Role> {
  return withMock(
    () => request<Role>({ method: 'PATCH', url: `/roles/${id}`, data: payload }),
    () => rolesMock.update(id, payload)
  );
}

/** DELETE /api/roles/:id — 403 si isSystem, 409 si tiene usuarios asignados. */
export function deleteRole(id: string): Promise<void> {
  return withMock(
    () => request<void>({ method: 'DELETE', url: `/roles/${id}` }),
    () => rolesMock.remove(id)
  );
}
