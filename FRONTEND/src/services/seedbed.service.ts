import type { ListParams, Paginated } from '@/types/api.types';
import type {
  AddSeedbedMemberPayload,
  ApplicationStatus,
  Seedbed,
  SeedbedApplication,
  SeedbedApplicationPayload,
  SeedbedFilters,
  SeedbedPayload,
  SeedbedProjectPayload,
} from '@/types/seedbeds.types';
import { request } from './http';
import { withMock } from './mockGate';
import { seedbedsMock } from '@/mocks/handlers/seedbeds';

export type ListSeedbedsParams = ListParams & SeedbedFilters;

/** GET /api/seedbeds?page&limit&search&sortBy&sortDir&researchLine&status — público. */
export function listSeedbeds(params: ListSeedbedsParams = {}): Promise<Paginated<Seedbed>> {
  return withMock(
    () => request<Paginated<Seedbed>>({ method: 'GET', url: '/seedbeds', params }),
    () => seedbedsMock.list(params)
  );
}

/** GET /api/seedbeds/:idOrSlug — público; acepta id o slug. */
export function getSeedbed(idOrSlug: string): Promise<Seedbed> {
  return withMock(
    () => request<Seedbed>({ method: 'GET', url: `/seedbeds/${idOrSlug}` }),
    () => seedbedsMock.get(idOrSlug)
  );
}

/** POST /api/seedbeds — requiere seedbeds.create */
export function createSeedbed(payload: SeedbedPayload): Promise<Seedbed> {
  return withMock(
    () => request<Seedbed>({ method: 'POST', url: '/seedbeds', data: payload }),
    () => seedbedsMock.create(payload)
  );
}

/** PATCH /api/seedbeds/:id — requiere seedbeds.update */
export function updateSeedbed(id: string, payload: Partial<SeedbedPayload>): Promise<Seedbed> {
  return withMock(
    () => request<Seedbed>({ method: 'PATCH', url: `/seedbeds/${id}`, data: payload }),
    () => seedbedsMock.update(id, payload)
  );
}

/** DELETE /api/seedbeds/:id — requiere seedbeds.delete; borra sus postulaciones en cascada. */
export function deleteSeedbed(id: string): Promise<void> {
  return withMock(
    () => request<void>({ method: 'DELETE', url: `/seedbeds/${id}` }),
    () => seedbedsMock.remove(id)
  );
}

/**
 * POST /api/seedbeds/:id/members — requiere seedbeds.update o
 * seedbeds.manage_own sobre ESTE semillero (ver src/lib/seedbedPolicy.ts).
 * Añade un integrante directamente, sin pasar por el flujo de postulación.
 */
export function addSeedbedMember(
  seedbedId: string,
  payload: AddSeedbedMemberPayload
): Promise<Seedbed> {
  return withMock(
    () =>
      request<Seedbed>({ method: 'POST', url: `/seedbeds/${seedbedId}/members`, data: payload }),
    () => seedbedsMock.addMember(seedbedId, payload)
  );
}

/** DELETE /api/seedbeds/:id/members/:memberId — mismo requisito que addSeedbedMember. */
export function removeSeedbedMember(seedbedId: string, memberId: string): Promise<Seedbed> {
  return withMock(
    () => request<Seedbed>({ method: 'DELETE', url: `/seedbeds/${seedbedId}/members/${memberId}` }),
    () => seedbedsMock.removeMember(seedbedId, memberId)
  );
}

/** POST /api/seedbeds/:id/projects — requiere seedbeds.update o seedbeds.manage_own. */
export function createSeedbedProject(
  seedbedId: string,
  payload: SeedbedProjectPayload
): Promise<Seedbed> {
  return withMock(
    () =>
      request<Seedbed>({ method: 'POST', url: `/seedbeds/${seedbedId}/projects`, data: payload }),
    () => seedbedsMock.createProject(seedbedId, payload)
  );
}

/** PATCH /api/seedbeds/:id/projects/:projectId — requiere seedbeds.update o seedbeds.manage_own. */
export function updateSeedbedProject(
  seedbedId: string,
  projectId: string,
  payload: Partial<SeedbedProjectPayload>
): Promise<Seedbed> {
  return withMock(
    () =>
      request<Seedbed>({
        method: 'PATCH',
        url: `/seedbeds/${seedbedId}/projects/${projectId}`,
        data: payload,
      }),
    () => seedbedsMock.updateProject(seedbedId, projectId, payload)
  );
}

/** DELETE /api/seedbeds/:id/projects/:projectId — requiere seedbeds.update o seedbeds.manage_own. */
export function deleteSeedbedProject(seedbedId: string, projectId: string): Promise<Seedbed> {
  return withMock(
    () =>
      request<Seedbed>({
        method: 'DELETE',
        url: `/seedbeds/${seedbedId}/projects/${projectId}`,
      }),
    () => seedbedsMock.deleteProject(seedbedId, projectId)
  );
}

export type ListApplicationsParams = ListParams & {
  seedbedId?: string;
  status?: ApplicationStatus | 'all';
};

/** GET /api/seedbeds/applications — requiere seedbeds.manage_applications */
export function listApplications(
  params: ListApplicationsParams = {}
): Promise<Paginated<SeedbedApplication>> {
  return withMock(
    () =>
      request<Paginated<SeedbedApplication>>({
        method: 'GET',
        url: '/seedbeds/applications',
        params,
      }),
    () => seedbedsMock.listApplications(params)
  );
}

/** POST /api/seedbeds/:id/applications — público (formulario de postulación). */
export function applyToSeedbed(payload: SeedbedApplicationPayload): Promise<SeedbedApplication> {
  return withMock(
    () =>
      request<SeedbedApplication>({
        method: 'POST',
        url: `/seedbeds/${payload.seedbedId}/applications`,
        data: payload,
      }),
    () => seedbedsMock.apply(payload)
  );
}

/**
 * PATCH /api/seedbeds/applications/:id — requiere seedbeds.manage_applications.
 * Al aprobar, el backend debe registrar al estudiante como integrante del semillero.
 */
export function reviewApplication(
  id: string,
  status: 'aprobada' | 'rechazada',
  reviewNote?: string
): Promise<SeedbedApplication> {
  return withMock(
    () =>
      request<SeedbedApplication>({
        method: 'PATCH',
        url: `/seedbeds/applications/${id}`,
        data: { status, reviewNote },
      }),
    () => seedbedsMock.reviewApplication(id, status, reviewNote)
  );
}
