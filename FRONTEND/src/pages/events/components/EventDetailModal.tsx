import { Calendar, CheckCircle2, Clock, MapPin, Mic, Ticket, Video } from 'lucide-react';
import { AttachmentList } from '@/components/media/AttachmentList';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EventRatingInput } from '@/components/reactions/EventRating';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { useReactionsFor } from '@/hooks/useReactions';
import { mediaUrl } from '@/helpers/media';
import { formatDateRange } from '@/helpers/utils';
import type { AcademicEvent } from '@/types/events.types';
import { canRegister, eventTypeVariant } from '../helpers/events';

interface EventDetailModalProps {
  event: AcademicEvent;
  onClose: () => void;
  onRegister: (event: AcademicEvent) => void;
}

/** Detalle completo de un evento: portada, datos clave, descripción, requisitos y documentos. */
export const EventDetailModal: React.FC<EventDetailModalProps> = ({ event: evt, onClose, onRegister }) => {
  useReactionsFor('events', [evt.id]);
  const facts = [
    {
      icon: Calendar,
      label: 'Fecha',
      value: formatDateRange(evt.startDate, evt.endDate),
    },
    { icon: Clock, label: 'Horario', value: evt.time },
    {
      icon: evt.isVirtual ? Video : MapPin,
      label: evt.isVirtual ? 'Modalidad' : 'Lugar',
      value: evt.isVirtual ? 'Virtual' : evt.location,
    },
    ...(evt.speaker
      ? [
          {
            icon: Mic,
            label: 'Ponente',
            value: [evt.speaker.name, evt.speaker.role, evt.speaker.organization].filter(Boolean).join(' · '),
          },
        ]
      : []),
  ].filter((f) => f.value);

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={evt.title}
      footer={
        <>
          <ReactionHeart type="events" id={evt.id} title={evt.title} size={18} className="mr-auto" />
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cerrar
          </Button>
          {canRegister(evt) && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Ticket className="h-3.5 w-3.5" />}
              onClick={() => onRegister(evt)}
            >
              Inscribirme ahora
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {evt.imageUrl && (
          <img
            src={mediaUrl(evt.imageUrl)}
            alt=""
            className="w-full aspect-[16/8] rounded-xl border border-border object-cover"
          />
        )}
        <Badge variant={eventTypeVariant(evt.type)}>{evt.type}</Badge>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 rounded-xl bg-surface-2 p-3">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ceis-primary" />
              <div className="min-w-0">
                <dt className="text-xs text-fg-muted">{label}</dt>
                <dd className="text-sm font-medium text-fg">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {evt.status === 'finished' && <EventRatingInput id={evt.id} title={evt.title} />}

        {evt.fullDescription && (
          <div className="max-w-[68ch] whitespace-pre-line text-sm leading-7 text-fg">{evt.fullDescription}</div>
        )}

        {evt.requirements && evt.requirements.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-fg">Requisitos para asistir</h3>
            <ul className="space-y-1.5">
              {evt.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2 text-sm text-fg-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ceis-primary" /> {req}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="border-t border-border pt-4 empty:hidden">
          <AttachmentList entity="events" entityId={evt.id} />
        </div>
      </div>
    </Modal>
  );
};
