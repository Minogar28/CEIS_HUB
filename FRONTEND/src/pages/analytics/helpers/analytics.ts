import { addDays, toDay } from '@/helpers/calendar';
import type { VisitModule } from '@/types/analytics.types';

export type Metric = 'views' | 'sessions';

export const METRICS: { key: Metric; label: string; unit: string }[] = [
  { key: 'views', label: 'Visitas', unit: 'visitas' },
  { key: 'sessions', label: 'Sesiones', unit: 'sesiones' },
];

export const VISIT_MODULE_LABELS: Record<VisitModule, string> = {
  home: 'Inicio',
  news: 'Noticias',
  events: 'Eventos',
  calendar: 'Calendario',
  seedbeds: 'Semilleros',
  curriculum: 'Pensum',
  about: 'Sobre el CEIS',
  panel: 'Panel administrativo',
};

/** Rango de los últimos `days` días, hoy incluido. */
export function lastDays(days: number): { from: string; to: string } {
  const to = toDay(new Date());
  return { from: addDays(to, 1 - days), to };
}
