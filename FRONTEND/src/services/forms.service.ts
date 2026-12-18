import { request } from './http';
import type { ListParams, Paginated } from '@/types/api.types';
import type { FormDefinition, FormPayload, FormStatus, PublicForm } from '@/types/forms.types';

export type ListFormsParams = ListParams & { status?: FormStatus | 'all' };

export function listForms(params: ListFormsParams = {}): Promise<Paginated<FormDefinition>> {
  return request<Paginated<FormDefinition>>({ url: '/forms', params });
}

/** GET /api/forms/public — abiertos y marcados para el sitio. */
export function listPublicForms(): Promise<PublicForm[]> {
  return request<PublicForm[]>({ url: '/forms/public' });
}

export function createForm(payload: FormPayload): Promise<FormDefinition> {
  return request<FormDefinition>({ method: 'POST', url: '/forms', data: payload });
}

export function updateForm(id: string, payload: Partial<FormPayload>): Promise<FormDefinition> {
  return request<FormDefinition>({ method: 'PATCH', url: `/forms/${id}`, data: payload });
}

export function deleteForm(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/forms/${id}` });
}

export function publishForm(id: string): Promise<FormDefinition> {
  return request<FormDefinition>({ method: 'POST', url: `/forms/${id}/publish` });
}

export function closeForm(id: string): Promise<FormDefinition> {
  return request<FormDefinition>({ method: 'POST', url: `/forms/${id}/close` });
}

export function reopenForm(id: string): Promise<FormDefinition> {
  return request<FormDefinition>({ method: 'POST', url: `/forms/${id}/reopen` });
}

export function syncFormResponses(id: string): Promise<FormDefinition> {
  return request<FormDefinition>({ method: 'POST', url: `/forms/${id}/responses/sync` });
}
