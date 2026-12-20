import type { ListParams, Paginated } from '@/types/api.types';
import type {
  AcademicEvent,
  EventPayload,
  EventRegistration,
  EventRegistrationPayload,
  EventStatus,
  EventType,
} from '@/types/events.types';
import type { Shift } from '@/types/ceis.types';
import { request } from './http';

export type ListEventsParams = ListParams & {
  type?: EventType | 'all';
  status?: EventStatus | 'all';
  /** upcoming = abiertos que no han terminado; past = cerrados, finalizados o cuya fecha de fin ya pasó. */
  tab?: 'upcoming' | 'past';
  /** AAAA-MM-DD: eventos que tocan ese rango. */
  from?: string;
  to?: string;
};

/** GET /api/events — público. */
export function listEvents(params: ListEventsParams = {}): Promise<Paginated<AcademicEvent>> {
  return request<Paginated<AcademicEvent>>({ method: 'GET', url: '/events', params });
}

/** GET /api/events/:idOrSlug — público. */
export function getEvent(idOrSlug: string): Promise<AcademicEvent> {
  return request<AcademicEvent>({ method: 'GET', url: `/events/${idOrSlug}` });
}

/** POST /api/events — requiere events.create */
export function createEvent(payload: EventPayload): Promise<AcademicEvent> {
  return request<AcademicEvent>({ method: 'POST', url: '/events', data: payload });
}

/** PATCH /api/events/:id — requiere events.update */
export function updateEvent(id: string, payload: Partial<EventPayload>): Promise<AcademicEvent> {
  return request<AcademicEvent>({ method: 'PATCH', url: `/events/${id}`, data: payload });
}

/** DELETE /api/events/:id — requiere events.delete */
export function deleteEvent(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/events/${id}` });
}

/**
 * POST /api/events/:id/registrations — público.
 * 409 EVENT_CLOSED | EVENT_ENDED | EVENT_FULL | REGISTRATION_DUPLICATED.
 */
export function registerToEvent(
  eventId: string,
  payload: EventRegistrationPayload
): Promise<EventRegistration> {
  return request<EventRegistration>({
    method: 'POST',
    url: `/events/${eventId}/registrations`,
    data: payload,
  });
}

export type ListEventRegistrationsParams = ListParams & { shift?: Shift | 'all' };

/** GET /api/events/:id/registrations — requiere events.read */
export function listEventRegistrations(
  eventId: string,
  params: ListEventRegistrationsParams = {}
): Promise<Paginated<EventRegistration>> {
  return request<Paginated<EventRegistration>>({
    method: 'GET',
    url: `/events/${eventId}/registrations`,
    params,
  });
}
