import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { registerToEvent } from '@/services/event.service';
import { ApiError } from '@/helpers/apiError';
import { applyServerErrors } from '@/helpers/formErrors';
import type { AcademicEvent } from '@/types/events.types';
import type { Shift } from '@/types/ceis.types';
import {
  eventRegistrationSchema,
  type EventRegistrationFormValues,
} from '@/helpers/validations/eventRegistration.schema';

/** Formulario de inscripción a un evento. `onChanged` recarga los cupos. */
export function useEventRegistration(onChanged: () => void) {
  const { user } = useAuth();
  const [registeringEvent, setRegisteringEvent] = useState<AcademicEvent | null>(null);

  useBodyScrollLock(registeringEvent !== null);
  useEscapeKey(() => setRegisteringEvent(null), registeringEvent !== null);

  const form = useForm<EventRegistrationFormValues>({
    resolver: zodResolver(eventRegistrationSchema),
    defaultValues: { name: '', email: '', studentCode: '', semester: 1, shift: '', website: '' },
  });

  useEffect(() => {
    if (!registeringEvent) return;
    form.reset({
      name: user?.name ?? '',
      email: user?.email ?? '',
      studentCode: user?.studentCode ?? '',
      semester: user?.semester ?? 1,
      // El perfil no guarda la jornada: se pregunta siempre
      shift: '',
      website: '',
    });
  }, [registeringEvent, user, form]);

  const submitRegistration = async ({ website, ...values }: EventRegistrationFormValues) => {
    if (!registeringEvent) return;
    // Honeypot lleno: éxito aparente sin contactar a la API
    if (website) {
      setRegisteringEvent(null);
      return;
    }
    try {
      // El esquema ya rechazó la jornada vacía
      await registerToEvent(registeringEvent.id, { ...values, shift: values.shift as Shift });
      toast.success(`¡Inscripción confirmada para "${registeringEvent.title}"!`);
      setRegisteringEvent(null);
      onChanged();
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo completar la inscripción.');
      if (error instanceof ApiError && ['EVENT_FULL', 'EVENT_CLOSED', 'EVENT_ENDED'].includes(error.code ?? '')) onChanged();
    }
  };

  return { registeringEvent, setRegisteringEvent, form, submitRegistration };
}
