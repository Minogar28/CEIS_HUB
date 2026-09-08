import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  Video,
  CheckCircle2,
  X,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { MOCK_EVENTS } from '@/data/mockEventsData';
import type { AcademicEvent, EventType } from '@/types/event.types';

export const Events: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [selectedType, setSelectedType] = useState<EventType>('Todos');
  const [registeringEvent, setRegisteringEvent] = useState<AcademicEvent | null>(null);
  const [viewingDetailEvent, setViewingDetailEvent] = useState<AcademicEvent | null>(null);

  // Formulario de inscripción
  const [registrationForm, setRegistrationForm] = useState({
    name: '',
    email: '',
    studentCode: '',
    semester: '1',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const eventTypes: EventType[] = [
    'Todos',
    'Congreso',
    'Hackathon',
    'Taller',
    'Asamblea',
    'Torneo',
  ];

  const filteredEvents = MOCK_EVENTS.filter((evt) => {
    const isPast = evt.status === 'finished' || evt.status === 'closed';
    const matchesTab = activeTab === 'upcoming' ? !isPast : isPast;
    const matchesType = selectedType === 'Todos' || evt.type === selectedType;
    return matchesTab && matchesType;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registrationForm.name || !registrationForm.email || !registrationForm.studentCode) {
      toast.error('Por favor completa todos los datos requeridos');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`¡Inscripción confirmada para "${registeringEvent?.title}"! Te hemos enviado un comprobante a ${registrationForm.email}`);
      setRegisteringEvent(null);
      setRegistrationForm({ name: '', email: '', studentCode: '', semester: '1' });
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c8793]/10 text-[#1c8793] text-xs font-semibold">
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>Agenda Académica & Cultural</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">
          Eventos, Talleres y Hackathons
        </h1>
        <p className="text-fg-muted text-sm sm:text-base max-w-2xl">
          Participa en las actividades formativas, torneos de programación, congresos y asambleas
          organizadas por el Consejo Estudiantil de Ingeniería de Sistemas (CEIS).
        </p>
      </div>

      {/* Tabs & Type Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-border pb-4">
        {/* Próximos vs Pasados */}
        <div className="flex items-center gap-2 bg-surface-3 p-1 rounded-2xl">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'upcoming'
                ? 'bg-surface text-[#1c8793] shadow-sm'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            Próximos Eventos ({MOCK_EVENTS.filter((e) => e.status === 'open').length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'past'
                ? 'bg-surface text-[#1c8793] shadow-sm'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            Eventos Pasados ({MOCK_EVENTS.filter((e) => e.status !== 'open').length})
          </button>
        </div>

        {/* Filtro por tipo */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 scrollbar-none">
          {eventTypes.map((type) => {
            const isSelected = selectedType === type;
            return (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#0f4c81] text-white'
                    : 'bg-surface text-fg-muted border border-border hover:bg-surface-2'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Event Cards Grid */}
      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => {
            const percentFilled = evt.capacity
              ? Math.min(100, Math.round((evt.registeredCount / evt.capacity) * 100))
              : null;
            const isClosed = evt.status !== 'open';

            return (
              <Card
                key={evt.id}
                className="flex flex-col justify-between hover:border-[#1c8793]/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="space-y-4">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between">
                    <Badge variant={evt.type === 'Hackathon' ? 'warning' : 'primary'}>
                      {evt.type}
                    </Badge>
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
                    <h3 className="font-bold text-fg text-base leading-snug">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-fg-muted mt-1.5 leading-relaxed line-clamp-3">
                      {evt.description}
                    </p>
                  </div>

                  {/* Date, Time & Location */}
                  <div className="space-y-1.5 pt-2 border-t border-border text-xs text-fg-muted font-medium">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-3.5 h-3.5 text-[#1c8793]" />
                      <span>{evt.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#1c8793]" />
                      <span>{evt.time}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#1c8793] shrink-0 mt-0.5" />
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
                            percentFilled && percentFilled > 80 ? 'bg-amber-500' : 'bg-[#1c8793]'
                          }`}
                          style={{ width: `${percentFilled}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-4 mt-4 border-t border-border flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setViewingDetailEvent(evt)}
                  >
                    Ver Detalles
                  </Button>
                  {!isClosed ? (
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Ticket className="w-3.5 h-3.5" />}
                      className="flex-1 font-bold"
                      onClick={() => setRegisteringEvent(evt)}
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
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface rounded-3xl border border-border p-8">
          <CalendarIcon className="w-12 h-12 text-fg-subtle mx-auto mb-3" />
          <h3 className="font-bold text-fg text-base">No hay eventos en esta categoría</h3>
          <p className="text-xs text-fg-muted mt-1">
            Pronto anunciaremos nuevas fechas y actividades académicas.
          </p>
        </div>
      )}

      {/* Modal de Detalle de Evento */}
      {viewingDetailEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface w-full max-w-xl rounded-3xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-border flex items-start justify-between">
              <div>
                <Badge variant="primary" className="mb-2">{viewingDetailEvent.type}</Badge>
                <h2 className="text-xl font-bold text-fg">{viewingDetailEvent.title}</h2>
              </div>
              <button
                onClick={() => setViewingDetailEvent(null)}
                className="p-1 text-fg-subtle hover:text-fg rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-sm text-fg whitespace-pre-line leading-relaxed">
              <div className="bg-surface-2 p-4 rounded-2xl border border-border space-y-1 text-xs">
                <p><strong>📅 Fecha:</strong> {viewingDetailEvent.date}</p>
                <p><strong>⏰ Horario:</strong> {viewingDetailEvent.time}</p>
                <p><strong>📍 Lugar:</strong> {viewingDetailEvent.location}</p>
                {viewingDetailEvent.speaker && (
                  <p>
                    <strong>🎙️ Ponente/Organizador:</strong> {viewingDetailEvent.speaker.name} (
                    {viewingDetailEvent.speaker.role})
                  </p>
                )}
              </div>
              <div>{viewingDetailEvent.fullDescription}</div>
              {viewingDetailEvent.requirements && (
                <div className="pt-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-fg-muted mb-2">
                    Requisitos para Asistir:
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-xs text-fg-muted">
                    {viewingDetailEvent.requirements.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="p-4 bg-surface-2 border-t border-border flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setViewingDetailEvent(null)}>
                Cerrar
              </Button>
              {viewingDetailEvent.status === 'open' && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Ticket className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setRegisteringEvent(viewingDetailEvent);
                    setViewingDetailEvent(null);
                  }}
                >
                  Inscribirme Ahora
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Registro a Evento */}
      {registeringEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface w-full max-w-md rounded-3xl shadow-2xl border border-border p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-[#1c8793] uppercase tracking-wider">
                  Inscripción Gratuita
                </span>
                <h3 className="text-lg font-bold text-fg mt-1">{registeringEvent.title}</h3>
              </div>
              <button
                onClick={() => setRegisteringEvent(null)}
                className="p-1 text-fg-subtle hover:text-fg rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <Input
                label="Nombre y Apellidos"
                placeholder="Ej: Manuel Francisco Amell"
                value={registrationForm.name}
                onChange={(e) =>
                  setRegistrationForm({ ...registrationForm, name: e.target.value })
                }
                required
              />
              <Input
                label="Correo Institucional"
                type="email"
                placeholder="usuario@unicartagena.edu.co"
                value={registrationForm.email}
                onChange={(e) =>
                  setRegistrationForm({ ...registrationForm, email: e.target.value })
                }
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Código Estudiantil"
                  placeholder="0222010045"
                  value={registrationForm.studentCode}
                  onChange={(e) =>
                    setRegistrationForm({ ...registrationForm, studentCode: e.target.value })
                  }
                  required
                />
                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-semibold text-fg">Semestre</label>
                  <select
                    value={registrationForm.semester}
                    onChange={(e) =>
                      setRegistrationForm({ ...registrationForm, semester: e.target.value })
                    }
                    className="w-full rounded-xl bg-surface-3 border border-transparent px-3 py-2.5 text-sm text-fg focus:bg-surface focus:ring-4 focus:ring-[#1c8793]/15"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((s) => (
                      <option key={s} value={s}>
                        Semestre {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  className="w-full font-bold"
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Confirmar Inscripción
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
