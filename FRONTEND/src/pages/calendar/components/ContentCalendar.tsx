import { ROUTES } from '@/routes/routes';
import { detailPath } from '@/helpers/contentDetail';
import React, { useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { periodTitle, type CalendarItem, type CalendarSpan } from '@/helpers/calendar';
import { cn, formatDate, parseDate } from '@/helpers/utils';
import { EventDialogs } from '@/pages/events/components/EventDialogs';
import { useEventRegistration } from '@/pages/events/hooks/useEventRegistration';
import { NewsArticleModal } from '@/pages/news/components/NewsArticleModal';
import { shareArticle } from '@/pages/news/helpers/share';
import type { AcademicEvent } from '@/types/events.types';
import type { NewsArticle } from '@/types/news.types';
import { useContentCalendar, type CalendarFilters } from '../hooks/useContentCalendar';
import { CalendarEntry } from './CalendarEntry';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';

const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const SPAN_OPTIONS: SegmentedOption<CalendarSpan>[] = [
  { value: 'month', label: 'Mes' },
  { value: 'week', label: 'Semana' },
];
const MAX_PER_CELL = 3;

export interface ContentCalendarProps extends CalendarFilters {
  /** Controles junto a Mes/Semana (p. ej. el icono de filtros). */
  actions?: React.ReactNode;
  /** En el sitio cada entrada enlaza a su página; en el panel se abre sin salir de él. */
  linkToDetail?: boolean;
}

/** Calendario de eventos y noticias: mes o semana, con el detalle de cada elemento. */
export const ContentCalendar: React.FC<ContentCalendarProps> = ({ actions, linkToDetail = true, ...filters }) => {
  const c = useContentCalendar(filters);
  const registration = useEventRegistration(c.reload);
  const [event, setEvent] = useState<AcademicEvent | null>(null);
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [selectedDay, setSelectedDay] = useState(c.today);
  const month = c.anchor.slice(0, 7);
  // En el móvil la celda no da para títulos: se listan debajo los del día elegido
  const agendaDay = c.byDay.has(selectedDay) ? selectedDay : c.anchor;
  const agenda = c.byDay.get(agendaDay) ?? [];

  const hrefFor = (item: CalendarItem) => {
    if (!linkToDetail) return undefined;
    const found = item.kind === 'event' ? c.findEvent(item.id) : c.findNews(item.id);
    return found ? detailPath(item.kind === 'event' ? ROUTES.events : ROUTES.news, found) : undefined;
  };
  const open = (item: CalendarItem) => (item.kind === 'event' ? setEvent(c.findEvent(item.id)) : setArticle(c.findNews(item.id)));
  const dayNumber = (day: string) => (
    <span
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs tabular-nums',
        day === c.today ? 'bg-ceis-primary font-bold text-white' : 'font-medium'
      )}
    >
      {parseDate(day).getDate()}
    </span>
  );

  return (
    <section aria-label="Calendario" className="rounded-2xl border border-border bg-surface">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
        <h2 className="min-w-40 text-lg font-bold text-fg" aria-live="polite">
          {periodTitle(c.anchor, c.span)}
        </h2>
        <div className="flex items-center gap-1">
          <IconButton label="Periodo anterior" onClick={() => c.move(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </IconButton>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              c.setAnchor(c.today);
              setSelectedDay(c.today);
            }}
          >
            Hoy
          </Button>
          <IconButton label="Periodo siguiente" onClick={() => c.move(1)}>
            <ChevronRight className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <SegmentedControl label="Periodo" options={SPAN_OPTIONS} value={c.span} onChange={c.setSpan} />
          {actions}
        </div>
      </div>

      {c.error ? (
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="No pudimos cargar el calendario"
          description={c.error.message}
          action={<Button variant="outline" size="sm" onClick={c.reload}>Reintentar</Button>}
        />
      ) : c.span === 'week' ? (
        <ol className={cn('grid grid-cols-1 divide-y divide-border transition-opacity md:grid-cols-7 md:divide-x md:divide-y-0', c.isLoading && 'opacity-50')} aria-busy={c.isLoading}>
          {c.days.map((day, i) => (
            <li key={day} className="min-w-0 space-y-2 p-3 md:min-h-72">
              <p className="flex items-center gap-2 text-fg-muted md:flex-col md:items-start md:gap-1">
                <span className="text-xs font-semibold">{WEEKDAYS[i]}</span>
                {dayNumber(day)}
              </p>
              {c.byDay.get(day)!.map((item) => (
                <CalendarEntry key={`${item.kind}-${item.id}`} item={item} to={hrefFor(item)} onOpen={open} />
              ))}
            </li>
          ))}
        </ol>
      ) : (
        <>
          <div className="overflow-hidden sm:rounded-b-2xl">
          <table className={cn('w-full table-fixed border-collapse transition-opacity', c.isLoading && 'opacity-50')} aria-busy={c.isLoading}>
            <thead>
              <tr>
                {WEEKDAYS.map((name) => (
                  <th key={name} scope="col" className="py-2 text-xs font-semibold text-fg-muted">
                    <span aria-hidden className="sm:hidden">{name.charAt(0)}</span>
                    <span className="sr-only sm:not-sr-only">{name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: c.days.length / 7 }, (_, week) => (
                <tr key={week}>
                  {c.days.slice(week * 7, week * 7 + 7).map((day) => {
                    const items = c.byDay.get(day)!;
                    const hidden = items.length - MAX_PER_CELL;
                    return (
                      <td
                        key={day}
                        className={cn(
                          'h-14 border-t border-border p-1 align-top sm:h-28 sm:border-l sm:first:border-l-0',
                          !day.startsWith(month) && 'bg-surface-2 text-fg-subtle',
                          day.startsWith(month) && 'text-fg'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedDay(day)}
                          aria-label={`${formatDate(day)}, ${items.length} elementos`}
                          aria-pressed={day === agendaDay}
                          className={cn('flex w-full flex-col items-center rounded-lg pb-1 sm:hidden', day === agendaDay && 'bg-surface-3')}
                        >
                          {dayNumber(day)}
                          <span className="mt-0.5 flex h-1.5 gap-0.5">
                            {items.slice(0, MAX_PER_CELL).map((item) => (
                              <span key={`${item.kind}-${item.id}`} className={cn('h-1.5 w-1.5 rounded-full', item.kind === 'event' ? 'bg-ceis-primary' : 'bg-ceis-accent')} />
                            ))}
                          </span>
                        </button>
                        <div className="hidden space-y-1 sm:block">
                          {dayNumber(day)}
                          {items.slice(0, MAX_PER_CELL).map((item) => (
                            <CalendarEntry key={`${item.kind}-${item.id}`} item={item} to={hrefFor(item)} onOpen={open} compact />
                          ))}
                          {hidden > 0 && (
                            <button
                              type="button"
                              className="w-full px-1.5 text-left text-xs font-semibold text-ceis-primary hover:underline cursor-pointer"
                              onClick={() => {
                                c.setAnchor(day);
                                c.setSpan('week');
                              }}
                            >
                              +{hidden} más
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div className="space-y-2 border-t border-border p-4 sm:hidden">
            <h3 className="text-sm font-semibold text-fg">{formatDate(agendaDay)}</h3>
            {agenda.length === 0 && <p className="text-sm text-fg-muted">Nada programado este día.</p>}
            {agenda.map((item) => (
              <CalendarEntry key={`${item.kind}-${item.id}`} item={item} to={hrefFor(item)} onOpen={open} />
            ))}
          </div>
        </>
      )}

      <EventDialogs viewing={event} onCloseDetail={() => setEvent(null)} registration={registration} />
      {article && <NewsArticleModal article={article} onClose={() => setArticle(null)} onShare={shareArticle} />}
    </section>
  );
};

export default ContentCalendar;
