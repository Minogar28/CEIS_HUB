import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Video } from 'lucide-react';
import { GlowCard } from '@/components/effects/GlowCard';
import { Reveal } from '@/components/effects/Reveal';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { Button } from '@/components/ui/Button';
import { detailPath } from '@/helpers/contentDetail';
import { cn, formatDateRange, parseDate } from '@/helpers/utils';
import { useReactionsFor } from '@/hooks/useReactions';
import { ROUTES } from '@/routes/routes';
import type { AcademicEvent } from '@/types/events.types';
import type { SiteSection } from '@/types/site.types';
import { SectionHeading, SectionNotice, SectionSkeleton, textLinkClass } from './SectionHeading';

const MONTH = new Intl.DateTimeFormat('es-CO', { month: 'short' });

/** Fecha en su columna y la traza de circuito que une los eventos en orden; el nodo lleno es el próximo. */
const AgendaDate: React.FC<{ date: string; next: boolean; last: boolean }> = ({ date, next, last }) => {
  const start = parseDate(date);
  return (
    <span className="flex shrink-0 gap-3" aria-hidden>
      <span className="flex w-12 flex-col items-end pt-4 leading-none">
        <span className={cn('font-bold tabular-nums', next ? 'text-4xl text-ceis-dark dark:text-ceis-secondary' : 'text-2xl text-fg')}>
          {start.getDate()}
        </span>
        <span className="mt-1 text-xs font-medium capitalize text-fg-muted">{MONTH.format(start).replace('.', '')}</span>
        {start.getFullYear() !== new Date().getFullYear() && <span className="mt-0.5 text-xs tabular-nums text-fg-muted">{start.getFullYear()}</span>}
      </span>
      <span className="relative w-3 self-stretch">
        <span className={cn('absolute left-[5px] w-0.5 bg-ceis-primary/30', next ? 'top-6' : 'top-0', last ? 'h-6' : '-bottom-3')} />
        <span
          className={cn(
            'absolute left-0 top-[1.15rem] h-3 w-3 rounded-full border-2 border-ceis-primary',
            next ? 'bg-ceis-secondary ring-4 ring-ceis-secondary/25' : 'bg-surface-2'
          )}
        />
      </span>
    </span>
  );
};

export interface EventsAgendaProps {
  section: SiteSection;
  events: AcademicEvent[];
  isLoading?: boolean;
  hasError?: boolean;
  onRetry: () => void;
}

export const EventsAgenda: React.FC<EventsAgendaProps> = ({ section, events, isLoading, hasError, onRetry }) => {
  useReactionsFor('events', events.map((e) => e.id));

  const body = () => {
    if (isLoading) return <SectionSkeleton rows={3} />;
    if (hasError) {
      return (
        <SectionNotice message="No pudimos cargar los eventos.">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        </SectionNotice>
      );
    }
    if (events.length === 0) {
      return (
        <SectionNotice message="No hay eventos con inscripciones abiertas.">
          <Link to={ROUTES.events} className={textLinkClass}>
            Ver eventos pasados
          </Link>
          <Link to={ROUTES.calendar} className={textLinkClass}>
            Abrir el calendario
          </Link>
        </SectionNotice>
      );
    }
    return (
      <ol className="mt-5">
        {events.map((evt, i) => {
          const next = i === 0;
          const Place = evt.isVirtual ? Video : MapPin;
          return (
            <Reveal as="li" key={evt.id} index={i} className={cn('flex gap-3 sm:gap-4', i < events.length - 1 && 'pb-3')}>
              <AgendaDate date={evt.startDate} next={next} last={i === events.length - 1} />
              <GlowCard className="min-w-0 flex-1">
                <div className="relative flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={detailPath(ROUTES.events, evt)}
                      className={cn(
                        'block rounded font-semibold leading-snug text-fg text-pretty underline-offset-4 decoration-border-strong hover:underline after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary',
                        next ? 'text-xl' : 'text-base'
                      )}
                    >
                      {evt.title}
                    </Link>
                    <span className={cn(next ? 'mt-1.5 block text-sm font-medium text-fg' : 'sr-only')}>
                      {formatDateRange(evt.startDate, evt.endDate)}
                    </span>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-fg-muted">
                      <span className="font-medium text-ceis-primary dark:text-ceis-secondary">{evt.type}</span>
                      {evt.location && (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <Place className="h-3.5 w-3.5 shrink-0" aria-hidden /> <span className="line-clamp-1">{evt.location}</span>
                        </span>
                      )}
                    </p>
                    {next && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-muted">{evt.description}</p>}
                  </div>
                  <ReactionHeart type="events" id={evt.id} title={evt.title} />
                </div>
              </GlowCard>
            </Reveal>
          );
        })}
      </ol>
    );
  };

  return (
    <section>
      <SectionHeading title={section.title} to={ROUTES.events} linkLabel="Ver todos" />
      {body()}
    </section>
  );
};
