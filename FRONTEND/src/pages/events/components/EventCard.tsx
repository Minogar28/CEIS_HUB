import { Calendar as CalendarIcon, CalendarDays, Clock, MapPin, Ticket, Video } from 'lucide-react';
import { mediaUrl } from '@/helpers/media';
import { formatDateRange, parseDate } from '@/helpers/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { AcademicEvent } from '@/types/events.types';
import { capacityPercent } from '../helpers/events';

interface EventCardProps {
  event: AcademicEvent;
  onViewDetails: (event: AcademicEvent) => void;
  onRegister: (event: AcademicEvent) => void;
}

const MONTH = new Intl.DateTimeFormat('es-CO', { month: 'short' });

/** Tarjeta de un evento: portada con la fecha en vidrio, datos, aforo y acciones. */
export const EventCard: React.FC<EventCardProps> = ({ event: evt, onViewDetails, onRegister }) => {
  const percentFilled = capacityPercent(evt);
  const isClosed = evt.status !== 'open';
  const start = parseDate(evt.startDate);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ceis-primary/35 hover:shadow-[0_16px_36px_-18px_rgb(15_76_129/0.35)]">
      <div className="relative aspect-[16/8] overflow-hidden bg-gradient-to-br from-ceis-accent/15 via-ceis-primary/10 to-ceis-secondary/15">
        {evt.imageUrl ? (
          <img
            src={mediaUrl(evt.imageUrl)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <CalendarDays className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-ceis-primary/40" />
        )}
        {start && (
          <span className="glass absolute left-3 top-3 flex w-12 flex-col items-center rounded-xl py-1.5 leading-none text-ceis-dark dark:text-white">
            <span className="text-lg font-bold tabular-nums">{start.getDate()}</span>
            <span className="mt-0.5 text-[11px] font-medium capitalize">{MONTH.format(start).replace('.', '')}</span>
          </span>
        )}
        <span className="glass absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-ceis-dark dark:text-white">
          {evt.isVirtual ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
          {evt.isVirtual ? 'Virtual' : 'Presencial'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Badge variant={evt.type === 'Hackathon' ? 'warning' : 'primary'} className="self-start">
          {evt.type}
        </Badge>
        <h3 className="mt-2.5 text-base font-semibold leading-snug text-fg">{evt.title}</h3>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-fg-muted">{evt.description}</p>

        <dl className="mt-4 space-y-1.5 text-xs text-fg-muted">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
            <dt className="sr-only">Fecha</dt>
            <dd>{formatDateRange(evt.startDate, evt.endDate)}</dd>
          </div>
          {evt.time && (
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <dt className="sr-only">Hora</dt>
              <dd>{evt.time}</dd>
            </div>
          )}
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <dt className="sr-only">Lugar</dt>
            <dd className="line-clamp-1">{evt.location}</dd>
          </div>
        </dl>

        {evt.capacity ? (
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs text-fg-muted">
              <span>Cupos ocupados</span>
              <span className="font-semibold tabular-nums text-fg">
                {evt.registeredCount} / {evt.capacity}
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
              role="progressbar"
              aria-valuenow={percentFilled ?? 0}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Cupos ocupados"
            >
              <div
                className={`h-full rounded-full ${percentFilled && percentFilled > 80 ? 'bg-amber-500' : 'bg-ceis-primary'}`}
                style={{ width: `${percentFilled}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onViewDetails(evt)}>
            Ver detalles
          </Button>
          {!isClosed ? (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Ticket className="h-3.5 w-3.5" />}
              className="flex-1"
              onClick={() => onRegister(evt)}
            >
              Inscribirme
            </Button>
          ) : (
            <Button variant="secondary" size="sm" disabled className="flex-1">
              {evt.status === 'closed' ? 'Inscripciones cerradas' : 'Finalizado'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
