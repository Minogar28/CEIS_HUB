import React from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { applyServerErrors } from '@/helpers/formErrors';
import { cn } from '@/helpers/utils';
import { subjectFormSchema, type SubjectFormValues } from '@/helpers/validations/curriculum.schema';
import type { Subject } from '@/types/curriculum.types';

export interface SubjectFormModalProps {
  /** null = nueva asignatura. */
  subject: Subject | null;
  /** Todas las asignaturas del pensum (para elegir prerrequisitos). */
  subjects: Subject[];
  onClose: () => void;
  onSubmit: (values: SubjectFormValues) => Promise<void>;
}

export const SubjectFormModal: React.FC<SubjectFormModalProps> = ({ subject, subjects, onClose, onSubmit }) => {
  const areaOptions = useCatalogOptions('curriculum_areas', 'key');
  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: subject
      ? {
          code: subject.code,
          name: subject.name,
          semester: subject.semester,
          credits: subject.credits,
          area: subject.area,
          description: subject.description,
          isElective: Boolean(subject.isElective),
          syllabusSummary: (subject.syllabusSummary ?? []).join('\n'),
          prerequisites: subject.prerequisites,
        }
      : { code: '', name: '', semester: 1, credits: 3, area: '', description: '', isElective: false, syllabusSummary: '', prerequisites: [] },
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const semester = Number(useWatch({ control, name: 'semester' })) || 1;

  // Solo pueden ser prerrequisito las de semestres anteriores (misma regla que el backend)
  const eligible = subjects
    .filter((s) => s.code !== subject?.code && s.semester < semester)
    .sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code));

  const submit = async (values: SubjectFormValues) => {
    try {
      await onSubmit({ ...values, prerequisites: values.prerequisites.filter((code) => eligible.some((s) => s.code === code)) });
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar la asignatura');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      dismissible={!isSubmitting}
      title={subject ? `Editar ${subject.name}` : 'Nueva asignatura'}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {subject ? 'Guardar cambios' : 'Añadir asignatura'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input label="Código" placeholder="101102" error={errors.code?.message} {...register('code')} />
          <div className="sm:col-span-3">
            <Input label="Nombre" error={errors.name?.message} {...register('name')} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input type="number" min={1} max={12} label="Semestre" error={errors.semester?.message} {...register('semester')} />
          <Input type="number" min={0} max={20} label="Créditos" error={errors.credits?.message} {...register('credits')} />
          <Select
            label="Área"
            options={areaOptions}
            placeholder={areaOptions.length ? 'Selecciona' : 'Crea las áreas en Catálogos'}
            error={errors.area?.message}
            {...register('area')}
          />
        </div>
        <Textarea label="Descripción" rows={3} error={errors.description?.message} {...register('description')} />
        <Textarea
          label="Ejes temáticos"
          rows={3}
          placeholder={'Uno por línea:\nFunciones y límites\nLa derivada'}
          error={errors.syllabusSummary?.message}
          {...register('syllabusSummary')}
        />

        <Controller
          control={control}
          name="prerequisites"
          render={({ field }) => (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-fg">Prerrequisitos</legend>
              <p className="text-xs text-fg-muted">Solo asignaturas de semestres anteriores al {semester}.</p>
              {eligible.length === 0 ? (
                <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-sm text-fg-muted">No hay asignaturas en semestres anteriores.</p>
              ) : (
                <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-border p-2">
                  {eligible.map((s) => {
                    const checked = field.value.includes(s.code);
                    return (
                      <button
                        key={s.code}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => field.onChange(checked ? field.value.filter((c) => c !== s.code) : [...field.value, s.code])}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer',
                          checked
                            ? 'border-ceis-primary bg-ceis-primary/10 text-ceis-primary dark:text-ceis-secondary'
                            : 'border-border text-fg-muted hover:bg-surface-2'
                        )}
                      >
                        {checked && <Check className="h-3 w-3" />}
                        <span className="tabular-nums">S{s.semester}</span> · {s.name}
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.prerequisites?.message && <p className="text-xs font-medium text-rose-600">{errors.prerequisites.message}</p>}
            </fieldset>
          )}
        />

        <Controller
          control={control}
          name="isElective"
          render={({ field }) => <Switch checked={field.value} onChange={field.onChange} label="Electiva" />}
        />
      </form>
    </Modal>
  );
};

export default SubjectFormModal;
