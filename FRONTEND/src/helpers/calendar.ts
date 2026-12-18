import { parseDate } from './utils';

export type CalendarSpan = 'month' | 'week';

export interface CalendarItem {
  id: string;
  kind: 'event' | 'news';
  title: string;
  /** AAAA-MM-DD, ambos incluidos. */
  start: string;
  end: string;
  /** Hora u otro dato corto. */
  detail?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Día local de un Date en AAAA-MM-DD. */
export const toDay = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const bogota = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' });
/** Día en Colombia de un instante ISO: el mismo criterio con el que filtra el backend. */
export const instantToDay = (iso: string): string => bogota.format(new Date(iso));

export function addDays(day: string, amount: number): string {
  const date = parseDate(day);
  date.setDate(date.getDate() + amount);
  return toDay(date);
}

/** Lunes de la semana de ese día. */
export const startOfWeek = (day: string): string => addDays(day, -((parseDate(day).getDay() + 6) % 7));

/** Días que se pintan: 7 en la semana; semanas completas (lunes a domingo) en el mes. */
export function visibleDays(anchor: string, span: CalendarSpan): string[] {
  if (span === 'week') {
    const first = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => addDays(first, i));
  }
  const date = parseDate(anchor);
  const first = startOfWeek(toDay(new Date(date.getFullYear(), date.getMonth(), 1)));
  const last = toDay(new Date(date.getFullYear(), date.getMonth() + 1, 0));
  const days: string[] = [];
  for (let day = first; day <= last || days.length % 7 !== 0; day = addDays(day, 1)) days.push(day);
  return days;
}

/** Periodo anterior o siguiente. En el mes cae en el día 1 para no saltarse meses cortos. */
export function moveAnchor(anchor: string, span: CalendarSpan, delta: number): string {
  if (span === 'week') return addDays(anchor, delta * 7);
  const date = parseDate(anchor);
  return toDay(new Date(date.getFullYear(), date.getMonth() + delta, 1));
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function periodTitle(anchor: string, span: CalendarSpan): string {
  if (span === 'month') return capitalize(parseDate(anchor).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }));
  const days = visibleDays(anchor, 'week');
  const format = (day: string, options: Intl.DateTimeFormatOptions) => parseDate(day).toLocaleDateString('es-CO', options);
  return `${format(days[0], { day: 'numeric', month: 'short' })} – ${format(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

/** Elementos por día. Un evento de varios días aparece en cada uno; los eventos van antes que las noticias. */
export function groupByDay(items: CalendarItem[], days: string[]): Map<string, CalendarItem[]> {
  const sorted = [...items].sort((a, b) => a.kind.localeCompare(b.kind) || a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  return new Map(days.map((day) => [day, sorted.filter((item) => item.start <= day && day <= item.end)]));
}
