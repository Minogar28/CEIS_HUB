import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { MultiImageField } from '@/components/media/MultiImageField';
import { applyServerErrors } from '@/helpers/formErrors';
import type { BoardPeriodPayload } from '@/services/ceis.service';
import type { BoardPeriod } from '@/types/ceis.types';

const schema = z
  .object({
    name: z.string().trim().min(4, 'Ej. 2025-2026').max(60),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona la fecha de inicio'),
    endDate: z.string(),
    description: z.string().trim().max(1000),
    groupPhotos: z.array(z.object({ image: z.string(), caption: z.string() })).max(12, 'Máximo 12 fotos'),
    isCurrent: z.boolean(),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, { message: 'Debe ser posterior al inicio', path: ['endDate'] });
type Values = z.infer<typeof schema>;

export interface PeriodFormModalProps {
  period: BoardPeriod | null;
  onClose: () => void;
  onSubmit: (payload: BoardPeriodPayload) => Promise<void>;
}

export const PeriodFormModal: React.FC<PeriodFormModalProps> = ({ period, onClose, onSubmit }) => {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: period
      ? { ...period, endDate: period.endDate ?? '', groupPhotos: period.groupPhotos.map((image) => ({ image, caption: '' })) }
      : { name: '', startDate: '', endDate: '', description: '', groupPhotos: [], isCurrent: false },
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = async (values: Values) => {
    try {
      await onSubmit({ ...values, endDate: values.endDate || null, groupPhotos: values.groupPhotos.map((p) => p.image) });
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el periodo');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      dismissible={!isSubmitting}
      title={period ? `Editar periodo ${period.name}` : 'Nuevo periodo'}
      description="Solo un periodo puede estar vigente: es el que se muestra en la página pública."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {period ? 'Guardar cambios' : 'Crear periodo'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Nombre del periodo" placeholder="2025-2026" error={errors.name?.message} {...register('name')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input type="date" label="Inicio" error={errors.startDate?.message} {...register('startDate')} />
          <Input type="date" label="Fin" helperText="Opcional" error={errors.endDate?.message} {...register('endDate')} />
        </div>
        <Textarea label="Descripción" rows={2} error={errors.description?.message} {...register('description')} />
        <Controller
          control={control}
          name="groupPhotos"
          render={({ field, fieldState }) => (
            <MultiImageField
              label="Fotos de grupo"
              max={12}
              value={field.value}
              onChange={field.onChange}
              hint="La junta completa; en «Sobre el CEIS» salen en carrusel. PNG, JPG o WebP, máximo 5 MB cada una."
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="isCurrent"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onChange={field.onChange}
              label="Periodo vigente"
              description="Al activarlo, el periodo vigente anterior deja de serlo."
            />
          )}
        />
      </form>
    </Modal>
  );
};

export default PeriodFormModal;
