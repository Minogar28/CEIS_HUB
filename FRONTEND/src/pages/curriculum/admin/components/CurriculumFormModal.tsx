import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/helpers/formErrors';
import { curriculumFormSchema, type CurriculumFormValues } from '@/helpers/validations/curriculum.schema';
import { CURRICULUM_SHIFT_LABELS, type Curriculum, type CurriculumShift } from '@/types/curriculum.types';

const SHIFT_OPTIONS = (Object.keys(CURRICULUM_SHIFT_LABELS) as CurriculumShift[]).map((value) => ({
  value,
  label: CURRICULUM_SHIFT_LABELS[value],
}));

export interface CurriculumFormModalProps {
  /** null = creación. */
  curriculum: Curriculum | null;
  onClose: () => void;
  onSubmit: (values: CurriculumFormValues) => Promise<void>;
}

export const CurriculumFormModal: React.FC<CurriculumFormModalProps> = ({ curriculum, onClose, onSubmit }) => {
  const form = useForm<CurriculumFormValues>({
    resolver: zodResolver(curriculumFormSchema),
    defaultValues: curriculum
      ? {
          name: curriculum.name,
          code: curriculum.code,
          year: curriculum.year,
          shift: curriculum.shift ?? 'day',
          description: curriculum.description,
          isCurrent: curriculum.isCurrent,
        }
      : { name: '', code: '', year: new Date().getFullYear(), shift: 'day', description: '', isCurrent: true },
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = async (values: CurriculumFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el pensum');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      title={curriculum ? 'Editar datos del pensum' : 'Nuevo pensum'}
      description="Puedes tener varias versiones vigentes al mismo tiempo, por ejemplo para cohortes distintas."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {curriculum ? 'Guardar cambios' : 'Crear pensum'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Nombre" placeholder="Pensum Ingeniería de Sistemas 2024" error={errors.name?.message} {...register('name')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Código" placeholder="SIS-2024" error={errors.code?.message} {...register('code')} />
          <Input type="number" label="Año de creación" min={1950} max={2100} error={errors.year?.message} {...register('year')} />
          <Select label="Jornada" options={SHIFT_OPTIONS} error={errors.shift?.message} {...register('shift')} />
        </div>
        <Textarea label="Descripción" rows={3} placeholder="Opcional: cohortes a las que aplica, acuerdo que lo aprueba…" error={errors.description?.message} {...register('description')} />
        <Controller
          control={control}
          name="isCurrent"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onChange={field.onChange}
              label="Vigente"
              description="Los pensums vigentes aparecen primero en la página pública."
            />
          )}
        />
      </form>
    </Modal>
  );
};

export default CurriculumFormModal;
