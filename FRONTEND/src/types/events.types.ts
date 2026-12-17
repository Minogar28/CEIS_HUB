export type EventType = 'Todos' | 'Congreso' | 'Hackathon' | 'Taller' | 'Asamblea' | 'Torneo';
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
}

export interface EventRegistration extends EventRegistrationPayload {
  id: string;
  eventId: string;
  createdAt: string;
}

export type AcademicEventType = Exclude<EventType, 'Todos'>;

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
