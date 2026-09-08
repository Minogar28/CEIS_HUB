import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { useAuth } from '@/hooks/useAuth';
import { applyToSeedbed } from '@/services/seedbedService';
import { INSTITUTIONAL_DOMAIN } from '@/lib/validations/auth.schema';
import { ApiError } from '@/lib/apiError';
import type { Seedbed } from '@/types/seedbed.types';

const applySchema = z.object({
  applicantName: z.string().trim().min(5, 'Ingresa tu nombre completo'),
  applicantEmail: z
    .string()
    .trim()
    .email('Ingresa un correo válido')
    .refine(
      (value) => value.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN),
      `Usa tu correo institucional (${INSTITUTIONAL_DOMAIN})`
    ),
  studentCode: z
    .string()
    .trim()
    .regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos'),
  semester: z.coerce.number().int().min(1).max(10),
  motivation: z
    .string()
    .trim()
    .min(40, 'Cuéntanos en al menos 40 caracteres por qué te interesa')
    .max(600, 'Máximo 600 caracteres'),
  website: z.string().optional(),
});

type ApplyFormValues = z.infer<typeof applySchema>;

const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));

export interface ApplyModalProps {
  open: boolean;
  seedbed: Seedbed;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ApplyModal: React.FC<ApplyModalProps> = ({ open, seedbed, onClose, onSuccess }) => {
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ApplyFormValues>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      applicantName: '',
      applicantEmail: '',
      studentCode: '',
      semester: 1,
      motivation: '',
      website: '',
    },
  });

  // Precargar con los datos de la sesión para ahorrarle el tecleo al estudiante
  useEffect(() => {
    if (!open) return;
    reset({
      applicantName: user?.name ?? '',
      applicantEmail: user?.email ?? '',
      studentCode: user?.studentCode ?? '',
      semester: user?.semester ?? 1,
      motivation: '',
      website: '',
    });
  }, [open, user, reset]);

  const onSubmit = async (values: ApplyFormValues) => {
    // Si el honeypot viene lleno, simular éxito silencioso sin contactar a la API
    if (values.website) {
      toast.success('¡Postulación enviada! El semillero revisará tu solicitud.');
      onSuccess?.();
      onClose();
      return;
    }

    try {
      await applyToSeedbed({ ...values, seedbedId: seedbed.id });
      toast.success('¡Postulación enviada! El semillero revisará tu solicitud.');
      onSuccess?.();
      onClose();
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) setError(field as keyof ApplyFormValues, { message });
        });
      }
      toast.error(apiError?.message ?? 'No se pudo enviar la postulación');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      dismissible={!isSubmitting}
      title={`Postularme a ${seedbed.acronym}`}
      description={seedbed.name}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmit(onSubmit)}
            isLoading={isSubmitting}
            rightIcon={<Send className="w-4 h-4" />}
          >
            Enviar postulación
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <HoneypotField register={register} />
        <Input
          label="Nombre completo"
          placeholder="Nombres y apellidos"
          error={errors.applicantName?.message}
          {...register('applicantName')}
        />

        <Input
          label="Correo institucional"
          type="email"
          placeholder={`usuario${INSTITUTIONAL_DOMAIN}`}
          error={errors.applicantEmail?.message}
          {...register('applicantEmail')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Código estudiantil"
            inputMode="numeric"
            placeholder="0222010045"
            error={errors.studentCode?.message}
            {...register('studentCode')}
          />
          <Select
            label="Semestre actual"
            options={SEMESTER_OPTIONS}
            error={errors.semester?.message}
            {...register('semester')}
          />
        </div>

        <Textarea
          label="¿Por qué quieres unirte?"
          placeholder="Cuéntanos qué te motiva, qué experiencia traes y en qué te gustaría aportar."
          rows={5}
          maxLength={600}
          showCount
          value={watch('motivation')}
          error={errors.motivation?.message}
          {...register('motivation')}
        />

        <p className="text-xs text-fg-muted bg-surface-3 rounded-xl p-3 leading-relaxed">
          Tus datos se comparten únicamente con el tutor y el líder de {seedbed.acronym} para evaluar
          la postulación. Recibirás la respuesta en tu correo institucional.
        </p>
      </form>
    </Modal>
  );
};

export default ApplyModal;
