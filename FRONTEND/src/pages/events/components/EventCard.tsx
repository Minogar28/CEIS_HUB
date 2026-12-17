import { Calendar as CalendarIcon, Clock, MapPin, Ticket, Video } from 'lucide-react';
import { formatDateRange } from '@/helpers/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { AcademicEvent } from '@/types/events.types';
import { capacityPercent } from '../helpers/events';

interface EventCardProps {
  event: AcademicEvent;
  onViewDetails: (event: AcademicEvent) => void;
  onRegister: (event: AcademicEvent) => void;
}

/** Tarjeta de un evento en la agenda: badges, datos, aforo y acciones. */
export const EventCard: React.FC<EventCardProps> = ({ event: evt, onViewDetails, onRegister }) => {
  const percentFilled = capacityPercent(evt);
  const isClosed = evt.status !== 'open';

  return (
    <Card className="flex flex-col justify-between hover:border-ceis-primary/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="space-y-4">
        {/* Top Badges */}
        <div className="flex items-center justify-between">
          <Badge variant={evt.type === 'Hackathon' ? 'warning' : 'primary'}>{evt.type}</Badge>
          {evt.isVirtual ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-md">
              <Video className="w-3 h-3" /> Virtual
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-fg-muted bg-surface-3 px-2 py-0.5 rounded-md">
              <MapPin className="w-3 h-3" /> Presencial
            </span>
          )}
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="font-bold text-fg text-base leading-snug">{evt.title}</h3>
          <p className="text-xs text-fg-muted mt-1.5 leading-relaxed line-clamp-3">
            {evt.description}
          </p>
        </div>

        {/* Date, Time & Location */}
        <div className="space-y-1.5 pt-2 border-t border-border text-xs text-fg-muted font-medium">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-3.5 h-3.5 text-ceis-primary" />
            <span>{formatDateRange(evt.startDate, evt.endDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-ceis-primary" />
            <span>{evt.time}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-ceis-primary shrink-0 mt-0.5" />
            <span className="line-clamp-1">{evt.location}</span>
          </div>
        </div>

        {/* Capacity Bar if exists */}
        {evt.capacity && (
          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-[11px] text-fg-muted">
              <span>Cupos ocupados</span>
              <span className="font-bold">
                {evt.registeredCount} / {evt.capacity} ({percentFilled}%)
              </span>
            </div>
            <div className="w-full bg-surface-3 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  percentFilled && percentFilled > 80 ? 'bg-amber-500' : 'bg-ceis-primary'
                }`}
                style={{ width: `${percentFilled}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Card Actions */}
      <div className="pt-4 mt-4 border-t border-border flex items-center gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={() => onViewDetails(evt)}>
          Ver Detalles
        </Button>
        {!isClosed ? (
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Ticket className="w-3.5 h-3.5" />}
            className="flex-1 font-bold"
            onClick={() => onRegister(evt)}
          >
            Inscribirme
          </Button>
        ) : (
          <Button variant="secondary" size="sm" disabled className="flex-1">
            Finalizado
          </Button>
        )}
      </div>
    </Card>
  );
};
