import type { AcademicEvent, EventType } from '@/types/events.types';

export const EVENT_TYPES: EventType[] = [
  'Todos',
  'Congreso',
  'Hackathon',
  'Taller',
  'Asamblea',
  'Torneo',
];

export type EventTab = 'upcoming' | 'past';

export const isPastEvent = (evt: AcademicEvent) =>
  evt.status === 'finished' || evt.status === 'closed';

/** Filtra por pestaña (próximos/pasados) y tipo de evento. */
export function filterEvents(
  events: AcademicEvent[],
  tab: EventTab,
  type: EventType
): AcademicEvent[] {
  return events.filter((evt) => {
    const matchesTab = tab === 'upcoming' ? !isPastEvent(evt) : isPastEvent(evt);
    const matchesType = type === 'Todos' || evt.type === type;
    return matchesTab && matchesType;
  });
}

/** Porcentaje de cupos ocupados; null si el evento no tiene aforo. */
export function capacityPercent(evt: AcademicEvent): number | null {
  return evt.capacity
    ? Math.min(100, Math.round((evt.registeredCount / evt.capacity) * 100))
    : null;
}

export const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));
