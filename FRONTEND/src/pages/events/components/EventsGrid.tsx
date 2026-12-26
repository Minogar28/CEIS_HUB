import { buttonClasses } from '@/components/ui/buttonStyles';
import { ROUTES } from '@/routes/routes';
import { FROM_LIST } from '@/hooks/useContentDetail';
import { detailPath } from '@/helpers/contentDetail';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, CalendarDays, Clock, MapPin, Ticket, Video } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { mediaUrl } from '@/helpers/media';
import { formatDateRange, parseDate } from '@/helpers/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ContentGrid } from '@/components/ui/ContentGrid';
import { EventRatingSummary } from '@/components/reactions/EventRating';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { useReactionsFor } from '@/hooks/useReactions';
import type { AcademicEvent, EventType } from '@/types/events.types';
import { canRegister, capacityPercent, eventTypeVariant, registrationClosedLabel } from '../helpers/events';

interface EventActions {
  onRegister: (event: AcademicEvent) => void;
}

const MONTH = new Intl.DateTimeFormat('es-CO', { month: 'short' });
const ACCENTS: Partial<Record<EventType, string>> = {
  Congreso: BRAND.accent,
  Hackathon: BRAND.amber,
  Taller: BRAND.primary,
  Torneo: BRAND.secondary,
};

/** Fecha y modalidad sobre la portada. */
const EventOverlay: React.FC<{ event: AcademicEvent }> = ({ event: evt }) => {
  const start = parseDate(evt.startDate);
  return (
    <>
      <span className="absolute left-2.5 top-2.5 flex w-12 flex-col items-center rounded-lg bg-surface py-1.5 leading-none text-fg">
        <span className="text-lg font-bold tabular-nums">{start.getDate()}</span>
        <span className="mt-0.5 text-xs font-medium capitalize">{MONTH.format(start).replace('.', '')}</span>
      </span>
      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-surface px-2 py-1 text-xs font-medium text-fg">
        {evt.isVirtual ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
        {evt.isVirtual ? 'Virtual' : 'Presencial'}
      </span>
    </>
  );
};

/** Datos, aforo y acciones de un evento. */
const EventBody: React.FC<{ event: AcademicEvent } & EventActions> = ({ event: evt, onRegister }) => {
  const percentFilled = capacityPercent(evt);
  const isClosed = !canRegister(evt);

  return (
    <>
      <Badge variant={eventTypeVariant(evt.type)} className="self-start">
        {evt.type}
      </Badge>
      <h3 className="mt-2.5 text-base font-semibold leading-snug text-fg">
        <Link to={detailPath(ROUTES.events, evt)} state={FROM_LIST} className="rounded hover:underline underline-offset-4">
          {evt.title}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-fg-muted">{evt.description}</p>

      <dl className="mt-4 space-y-1.5 text-sm text-fg-muted">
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

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        {evt.status === 'finished' ? <EventRatingSummary id={evt.id} /> : <span />}
        <ReactionHeart type="events" id={evt.id} title={evt.title} />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Link to={detailPath(ROUTES.events, evt)} state={FROM_LIST} className={buttonClasses({ variant: 'outline', size: 'sm', className: 'flex-1' })}>
          Ver detalles
        </Link>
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
            {registrationClosedLabel(evt)}
          </Button>
        )}
      </div>
    </>
  );
};

export const EventsGrid: React.FC<{ events: AcademicEvent[] } & EventActions> = ({ events, ...actions }) => {
  useReactionsFor(
    'events',
    events.map((event) => event.id)
  );
  return (
    <ContentGrid
      items={events.map((event) => ({
        key: event.id,
        image: mediaUrl(event.imageUrl),
        placeholder: <CalendarDays className="h-10 w-10" />,
        accent: ACCENTS[event.type] ?? BRAND.dark,
        overlay: <EventOverlay event={event} />,
        content: <EventBody event={event} {...actions} />,
      }))}
    />
  );
};

export default EventsGrid;
