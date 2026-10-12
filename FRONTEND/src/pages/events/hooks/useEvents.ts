import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { MOCK_EVENTS } from '@/mocks/mockEventsData';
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

  const filteredEvents = filterEvents(MOCK_EVENTS, activeTab, selectedType);
  const openCount = MOCK_EVENTS.filter((e) => e.status === 'open').length;

  const submitRegistration = async (values: EventRegistrationFormValues) => {
    // Si el honeypot viene lleno, simular éxito silencioso sin contactar a la API
    if (!values.website) {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    toast.success(
      `¡Inscripción confirmada para "${registeringEvent?.title}"! Te hemos enviado un comprobante a ${values.email}`
    );
    setRegisteringEvent(null);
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
    openCount,
    pastCount: MOCK_EVENTS.length - openCount,
    form,
    submitRegistration,
    startRegistration,
  };
}
