import type { ListParams, Paginated } from '@/types/api.types';
import type { ContactMessage, ContactMessageStatus, ContactPayload } from '@/types/contact.types';
import { request } from './http';

/** POST /api/contact — público. */
export function sendContactMessage(payload: ContactPayload): Promise<{ id: string; message: string }> {
  return request<{ id: string; message: string }>({ method: 'POST', url: '/contact', data: payload });
}

export type ListContactParams = ListParams & { status?: ContactMessageStatus | 'all' };

/** GET /api/contact/messages — requiere contact.read */
export function listContactMessages(
  params: ListContactParams = {}
): Promise<Paginated<ContactMessage>> {
  return request<Paginated<ContactMessage>>({ method: 'GET', url: '/contact/messages', params });
}

/** PATCH /api/contact/messages/:id — requiere contact.update */
export function updateContactMessageStatus(
  id: string,
  status: ContactMessageStatus
): Promise<ContactMessage> {
  return request<ContactMessage>({
    method: 'PATCH',
    url: `/contact/messages/${id}`,
    data: { status },
  });
}
