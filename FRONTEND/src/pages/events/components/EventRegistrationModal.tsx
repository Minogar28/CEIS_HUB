import { CheckCircle2 } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import type { AcademicEvent } from '@/types/events.types';
import type { EventRegistrationFormValues } from '@/helpers/validations/eventRegistration.schema';
import { SHIFT_OPTIONS } from '@/helpers/shift';
import { SEMESTER_OPTIONS } from '../helpers/events';

interface EventRegistrationModalProps {
  event: AcademicEvent;
  form: UseFormReturn<EventRegistrationFormValues>;
  onSubmit: (values: EventRegistrationFormValues) => void;
  onClose: () => void;
}

/** Modal con el formulario de inscripción gratuita a un evento. */
export const EventRegistrationModal: React.FC<EventRegistrationModalProps> = ({
  event: evt,
  form,
  onSubmit,
  onClose,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <Modal open onClose={onClose} title={evt.title} description="Inscripción gratuita">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
          <HoneypotField register={register} />
          <Input
            label="Nombre y Apellidos"
            placeholder="Ej: Manuel Francisco Amell"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Correo Institucional"
            type="email"
            placeholder="usuario@unicartagena.edu.co"
            error={errors.email?.message}
            {...register('email')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Código Estudiantil"
              placeholder="0222010045"
              error={errors.studentCode?.message}
              {...register('studentCode')}
            />
            <Select
              label="Semestre"
              options={SEMESTER_OPTIONS}
              error={errors.semester?.message}
              {...register('semester')}
            />
          </div>
          <Select
            label="Jornada"
            placeholder="Selecciona tu jornada"
            options={SHIFT_OPTIONS}
            error={errors.shift?.message}
            {...register('shift')}
          />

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
    </Modal>
  );
};
