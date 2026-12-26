import { ROUTES } from '@/routes/routes';
import { FROM_LIST } from '@/hooks/useContentDetail';
import { detailPath } from '@/helpers/contentDetail';
import { Link } from 'react-router-dom';
import React from 'react';
import { CalendarDays, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ContentRow } from '@/components/ui/ContentRow';
import { formatDateRange } from '@/helpers/utils';
import type { AcademicEvent } from '@/types/events.types';
import { canRegister, eventTypeVariant, registrationClosedLabel } from '../helpers/events';

export interface EventRowProps {
  event: AcademicEvent;
  onRegister: (event: AcademicEvent) => void;
}

export const EventRow: React.FC<EventRowProps> = ({ event, onRegister }) => (
  <ContentRow
    title={event.title}
    description={event.description}
    imageUrl={event.imageUrl}
    icon={CalendarDays}
    badges={<Badge variant={eventTypeVariant(event.type)}>{event.type}</Badge>}
    meta={[formatDateRange(event.startDate, event.endDate), event.time, event.isVirtual ? 'Virtual' : event.location]
      .filter(Boolean)
      .join(' · ')}
    renderTitle={(title) => (
      <Link to={detailPath(ROUTES.events, event)} state={FROM_LIST} className="rounded hover:text-ceis-primary">
        {title}
      </Link>
    )}
    actions={
      canRegister(event) ? (
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Ticket className="h-3.5 w-3.5" />}
          onClick={() => onRegister(event)}
        >
          Inscribirme
        </Button>
      ) : (
        <Badge variant="secondary">{registrationClosedLabel(event)}</Badge>
      )
    }
  />
);
