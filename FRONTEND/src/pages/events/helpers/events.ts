import type { AcademicEvent, EventType } from '@/types/events.types';

/** Valor del filtro que no filtra; los tipos salen del catálogo (useCatalogNames('event_types')). */
export const ALL_EVENT_TYPES = 'Todos';

export type EventTab = 'upcoming' | 'past';

/** Mismo criterio que la pestaña «Pasados» del servidor: cerrado, finalizado o con su último día ya pasado. */
export const isPastEvent = (evt: AcademicEvent) =>
  evt.status === 'finished' || evt.status === 'closed' || Boolean(evt.hasEnded);

/** Admite inscripciones: abierto y sin terminar (`hasEnded` lo calcula el servidor con la hora de Colombia). */
export const canRegister = (evt: AcademicEvent) => evt.status === 'open' && !evt.hasEnded;

/** Texto en lugar del botón de inscripción cuando no se admite. */
export const registrationClosedLabel = (evt: AcademicEvent) =>
  evt.status === 'closed' && !evt.hasEnded ? 'Inscripciones cerradas' : 'Finalizado';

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

/** Hackathon va en ámbar para destacar; el resto con el color principal. */
export const eventTypeVariant = (type: EventType): 'warning' | 'primary' => (type === 'Hackathon' ? 'warning' : 'primary');
