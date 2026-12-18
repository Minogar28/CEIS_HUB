import type { EventStatus } from '@/types/events.types';

export const EVENT_STATUS_META: Record<EventStatus, { label: string; variant: 'success' | 'warning' | 'secondary' }> = {
  open: { label: 'Inscripciones abiertas', variant: 'success' },
  closed: { label: 'Inscripciones cerradas', variant: 'warning' },
  finished: { label: 'Finalizado', variant: 'secondary' },
};

export const EVENT_STATUS_OPTIONS = (Object.keys(EVENT_STATUS_META) as EventStatus[]).map((s) => ({
  value: s,
  label: EVENT_STATUS_META[s].label,
}));
