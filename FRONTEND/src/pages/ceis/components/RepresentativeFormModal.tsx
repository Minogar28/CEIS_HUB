import React from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { applyServerErrors } from '@/helpers/formErrors';
import type { RepresentativePayload } from '@/services/ceis.service';
import { SHIFT_LABELS, type SemesterRepresentative } from '@/types/ceis.types';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import type { RepresentativeSlot } from '../hooks/useRepresentatives';

const schema = z.object({
  name: z.string().trim().min(3, 'Escribe el nombre').max(120),
  email: z.union([z.literal(''), z.string().trim().email('Correo inválido')]),
  photo: z.string(),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

export interface RepresentativeFormModalProps {
  slot: RepresentativeSlot;
  onClose: () => void;
  onSubmit: (payload: RepresentativePayload) => Promise<void>;
  onDelete?: (representative: SemesterRepresentative) => void;
}

export const RepresentativeFormModal: React.FC<RepresentativeFormModalProps> = ({ slot, onClose, onSubmit, onDelete }) => {
  const rep = slot.representative;
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: rep?.name ?? '', email: rep?.email ?? '', photo: rep?.photo ?? '', isActive: rep?.isActive ?? true },
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const name = useWatch({ control, name: 'name' });

  const submit = async (values: Values) => {
    try {
      await onSubmit({ ...values, semester: slot.semester, shift: slot.shift });
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el representante');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      title={`Representante de ${slot.semester}° semestre`}
      description={SHIFT_LABELS[slot.shift]}
      footer={
        <>
          {rep && onDelete && (
            <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
              <Button variant="ghost" size="sm" className="mr-auto hover:text-rose-600" onClick={() => onDelete(rep)} disabled={isSubmitting}>
                Quitar
              </Button>
            </Can>
          )}
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {rep ? 'Guardar cambios' : 'Añadir representante'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Controller
          control={control}
          name="photo"
          render={({ field }) => (
            <ImageUploadField label="Foto" value={field.value} onChange={field.onChange} name={name} disabled={isSubmitting} />
          )}
        />
        <Input label="Nombre completo" error={errors.name?.message} {...register('name')} />
        <Input label="Correo" type="email" helperText="Opcional" error={errors.email?.message} {...register('email')} />
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch checked={field.value} onChange={field.onChange} label="Activo" description="Solo los activos aparecen en la página pública." />
          )}
        />
      </form>
    </Modal>
  );
};

export default RepresentativeFormModal;
