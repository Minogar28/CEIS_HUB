export type EventType = 'Todos' | 'Congreso' | 'Hackathon' | 'Taller' | 'Asamblea' | 'Torneo';
export type EventStatus = 'open' | 'closed' | 'finished';

export interface AcademicEvent {
  id: string;
  title: string;
  slug: string;
  type: EventType;
  status: EventStatus;
  date: string;
  endDate?: string;
  time: string;
  location: string;
  isVirtual?: boolean;
  virtualLink?: string;
  description: string;
  fullDescription: string;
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

export interface EventRegistration {
  eventId: string;
  name: string;
  email: string;
  studentCode: string;
  semester: number;
}
