import React from 'react';
import { CalendarDays, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ContentRow } from '@/components/ui/ContentRow';
import { formatDateRange } from '@/helpers/utils';
import type { AcademicEvent } from '@/types/events.types';
import { eventTypeVariant } from '../helpers/events';

export interface EventRowProps {
  event: AcademicEvent;
  onViewDetails: (event: AcademicEvent) => void;
  onRegister: (event: AcademicEvent) => void;
}

export const EventRow: React.FC<EventRowProps> = ({ event, onViewDetails, onRegister }) => (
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
      <button
        type="button"
        onClick={() => onViewDetails(event)}
        className="text-left hover:text-ceis-primary cursor-pointer"
      >
        {title}
      </button>
    )}
    actions={
      event.status === 'open' ? (
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Ticket className="h-3.5 w-3.5" />}
          onClick={() => onRegister(event)}
        >
          Inscribirme
        </Button>
      ) : (
        <Badge variant="secondary">{event.status === 'closed' ? 'Inscripciones cerradas' : 'Finalizado'}</Badge>
      )
    }
  />
);
