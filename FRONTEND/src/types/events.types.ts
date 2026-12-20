import type { Shift } from './ceis.types';

/** Nombre de una entrada del catálogo `event_types`; 'Todos' solo en filtros. */
export type EventType = string;
export type EventStatus = 'open' | 'closed' | 'finished';

export interface AcademicEvent {
  id: string;
  title: string;
  slug: string;
  type: EventType;
  status: EventStatus;
  /** Fecha de inicio AAAA-MM-DD. */
  startDate: string;
  /** Fecha de fin AAAA-MM-DD (eventos de varios días). */
  endDate?: string;
  time: string;
  location: string;
  isVirtual?: boolean;
  virtualLink?: string;
  description: string;
  fullDescription: string;
  imageUrl?: string;
  capacity?: number;
  registeredCount: number;
  /** El último día del evento ya pasó (hora de Colombia): no admite inscripciones aunque siga «open». */
  hasEnded?: boolean;
  speaker?: {
    name: string;
    role: string;
    organization?: string;
  };
  requirements?: string[];
  tags: string[];
}

export interface EventRegistrationPayload {
  name: string;
  email: string;
  studentCode: string;
  semester: number;
  /** Jornada del estudiante (diurna/nocturna). */
  shift: Shift;
}

export interface EventRegistration extends Omit<EventRegistrationPayload, 'shift'> {
  id: string;
  eventId: string;
  /** Ausente en las inscripciones anteriores a la jornada. */
  shift?: Shift;
  createdAt: string;
}

export type AcademicEventType = string;

export interface EventPayload {
  title: string;
  type: AcademicEventType;
  status: EventStatus;
  startDate: string;
  endDate?: string | null;
  time: string;
  location: string;
  isVirtual: boolean;
  virtualLink?: string;
  description: string;
  fullDescription: string;
  imageUrl?: string;
  capacity?: number | null;
  speaker?: { name: string; role: string; organization?: string } | null;
  requirements: string[];
  tags: string[];
}
