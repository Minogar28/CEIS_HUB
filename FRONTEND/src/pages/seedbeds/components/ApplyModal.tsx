import React from 'react';
import { Send } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { SHIFT_OPTIONS } from '@/helpers/shift';
import { INSTITUTIONAL_DOMAIN } from '@/helpers/validations/auth.schema';
import type { Seedbed } from '@/types/seedbeds.types';
import { useApplyModal } from '../hooks/useApplyModal';
import { SEMESTER_OPTIONS } from '../helpers/apply.schema';
import { ModalActions } from '@/components/ui/ModalActions';

export interface ApplyModalProps {
  open: boolean;
  seedbed: Seedbed;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ApplyModal: React.FC<ApplyModalProps> = ({ open, seedbed, onClose, onSuccess }) => {
  const { form, submit } = useApplyModal({ open, seedbed, onClose, onSuccess });
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      dismissible={!isSubmitting}
      title={`Postularme a ${seedbed.acronym}`}
      description={seedbed.name}
      footer={
        <ModalActions
          onCancel={onClose}
          onConfirm={handleSubmit(submit)}
          confirmLabel="Enviar postulación"
          busy={isSubmitting}
          confirmRightIcon={<Send className="w-4 h-4" />}
        />
      }
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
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

        <Select
          label="Jornada"
          placeholder="Selecciona tu jornada"
          options={SHIFT_OPTIONS}
          error={errors.shift?.message}
          {...register('shift')}
        />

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

        <p className="text-sm text-fg-muted bg-surface-3 rounded-xl p-3 leading-relaxed">
          Tus datos se comparten únicamente con el tutor y el líder de {seedbed.acronym} para evaluar
          la postulación. Recibirás la respuesta en tu correo institucional.
        </p>
      </form>
    </Modal>
  );
};

export default ApplyModal;
