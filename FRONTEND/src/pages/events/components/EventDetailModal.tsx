import { Ticket, X } from 'lucide-react';
import { formatDateRange } from '@/helpers/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { AcademicEvent } from '@/types/events.types';

interface EventDetailModalProps {
  event: AcademicEvent;
  onClose: () => void;
  onRegister: (event: AcademicEvent) => void;
}

/** Modal con el detalle completo de un evento. */
export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event: evt,
  onClose,
  onRegister,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
    <div className="bg-surface w-full max-w-xl rounded-3xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[90vh]">
      <div className="p-6 border-b border-border flex items-start justify-between">
        <div>
          <Badge variant="primary" className="mb-2">
            {evt.type}
          </Badge>
          <h2 className="text-xl font-bold text-fg">{evt.title}</h2>
        </div>
        <button onClick={onClose} className="p-1 text-fg-subtle hover:text-fg rounded-full">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto space-y-4 text-sm text-fg whitespace-pre-line leading-relaxed">
        <div className="bg-surface-2 p-4 rounded-2xl border border-border space-y-1 text-xs">
          <p>
            <strong>📅 Fecha:</strong> {formatDateRange(evt.startDate, evt.endDate)}
          </p>
          <p>
            <strong>⏰ Horario:</strong> {evt.time}
          </p>
          <p>
            <strong>📍 Lugar:</strong> {evt.location}
          </p>
          {evt.speaker && (
            <p>
              <strong>🎙️ Ponente/Organizador:</strong> {evt.speaker.name} ({evt.speaker.role})
            </p>
          )}
        </div>
        <div>{evt.fullDescription}</div>
        {evt.requirements && (
          <div className="pt-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-fg-muted mb-2">
              Requisitos para Asistir:
            </h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-fg-muted">
              {evt.requirements.map((req, i) => (
                <li key={i}>{req}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="p-4 bg-surface-2 border-t border-border flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cerrar
        </Button>
        {evt.status === 'open' && (
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Ticket className="w-3.5 h-3.5" />}
            onClick={() => onRegister(evt)}
          >
            Inscribirme Ahora
          </Button>
        )}
      </div>
    </div>
  </div>
);
