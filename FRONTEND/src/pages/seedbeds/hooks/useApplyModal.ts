import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { applyToSeedbed } from '@/services/seedbed.service';
import { ApiError } from '@/helpers/apiError';
import type { Shift } from '@/types/ceis.types';
import type { Seedbed } from '@/types/seedbeds.types';
import { applySchema, type ApplyFormValues } from '../helpers/apply.schema';

interface UseApplyModalOptions {
  open: boolean;
  seedbed: Seedbed;
  onClose: () => void;
  onSuccess?: () => void;
}

/** Formulario de postulación pública: precarga los datos de la sesión y envía. */
export function useApplyModal({ open, seedbed, onClose, onSuccess }: UseApplyModalOptions) {
  const { user } = useAuth();

  const form = useForm<ApplyFormValues>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      applicantName: '',
      applicantEmail: '',
      studentCode: '',
      semester: 1,
      shift: '',
      motivation: '',
      website: '',
    },
  });

  // Precargar con los datos de la sesión para ahorrarle el tecleo al estudiante
  useEffect(() => {
    if (!open) return;
    form.reset({
      applicantName: user?.name ?? '',
      applicantEmail: user?.email ?? '',
      studentCode: user?.studentCode ?? '',
      semester: user?.semester ?? 1,
      // El perfil no guarda la jornada: se pregunta siempre
      shift: '',
      motivation: '',
      website: '',
    });
  }, [open, user, form]);

  const submit = async (values: ApplyFormValues) => {
    // Si el honeypot viene lleno, simular éxito silencioso sin contactar a la API
    if (values.website) {
      toast.success('¡Postulación enviada! El semillero revisará tu solicitud.');
      onSuccess?.();
      onClose();
      return;
    }

    try {
      // El esquema ya rechazó la jornada vacía
      await applyToSeedbed({ ...values, shift: values.shift as Shift, seedbedId: seedbed.id });
      toast.success('¡Postulación enviada! El semillero revisará tu solicitud.');
      onSuccess?.();
      onClose();
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) form.setError(field as keyof ApplyFormValues, { message });
        });
      }
      toast.error(apiError?.message ?? 'No se pudo enviar la postulación');
    }
  };

  return { form, submit };
}
