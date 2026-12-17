import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { loadAllEvents } from '@/helpers/publicContent';
import { registerToEvent } from '@/services/event.service';
import { ApiError } from '@/helpers/apiError';
import type { AcademicEvent, EventType } from '@/types/events.types';
import {
  eventRegistrationSchema,
  type EventRegistrationFormValues,
} from '@/helpers/validations/eventRegistration.schema';
import { filterEvents, type EventTab } from '../helpers/events';

/** Pestañas, filtros, modales y formulario de inscripción de la página de eventos. */
export function useEvents() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<EventTab>('upcoming');
  const [selectedType, setSelectedType] = useState<EventType>('Todos');
  const [registeringEvent, setRegisteringEvent] = useState<AcademicEvent | null>(null);
  const [viewingDetailEvent, setViewingDetailEvent] = useState<AcademicEvent | null>(null);

  const isModalOpen = Boolean(registeringEvent || viewingDetailEvent);
  useBodyScrollLock(isModalOpen);
  useEscapeKey(() => {
    setRegisteringEvent(null);
    setViewingDetailEvent(null);
  }, isModalOpen);

  const form = useForm<EventRegistrationFormValues>({
    resolver: zodResolver(eventRegistrationSchema),
    defaultValues: {
      name: '',
      email: '',
      studentCode: '',
      semester: 1,
      website: '',
    },
  });

  useEffect(() => {
    if (!registeringEvent) return;
    form.reset({
      name: user?.name ?? '',
      email: user?.email ?? '',
      studentCode: user?.studentCode ?? '',
      semester: user?.semester ?? 1,
      website: '',
    });
  }, [registeringEvent, user, form]);

  const { data, isLoading, error, reload } = useAsyncResource(loadAllEvents, []);
  const events = useMemo(() => data ?? [], [data]);
  const filteredEvents = filterEvents(events, activeTab, selectedType);
  const openCount = events.filter((e) => e.status === 'open').length;

  const submitRegistration = async (values: EventRegistrationFormValues) => {
    if (!registeringEvent) return;
    // Honeypot lleno: éxito aparente sin contactar a la API
    if (values.website) {
      setRegisteringEvent(null);
      return;
    }
    try {
      await registerToEvent(registeringEvent.id, {
        name: values.name,
        email: values.email,
        studentCode: values.studentCode,
        semester: values.semester,
      });
      toast.success(`¡Inscripción confirmada para "${registeringEvent.title}"!`);
      setRegisteringEvent(null);
      reload(); // actualiza los cupos ocupados
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null;
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) form.setError(field as keyof EventRegistrationFormValues, { message });
        });
      }
      toast.error(apiError?.message ?? 'No se pudo completar la inscripción.');
      if (apiError?.code === 'EVENT_FULL' || apiError?.code === 'EVENT_CLOSED') reload();
    }
  };

  const startRegistration = (evt: AcademicEvent) => {
    setRegisteringEvent(evt);
    setViewingDetailEvent(null);
  };

  return {
    activeTab,
    setActiveTab,
    selectedType,
    setSelectedType,
    registeringEvent,
    setRegisteringEvent,
    viewingDetailEvent,
    setViewingDetailEvent,
    filteredEvents,
    isLoading,
    error,
    reload,
    openCount,
    pastCount: events.length - openCount,
    form,
    submitRegistration,
    startRegistration,
  };
}
