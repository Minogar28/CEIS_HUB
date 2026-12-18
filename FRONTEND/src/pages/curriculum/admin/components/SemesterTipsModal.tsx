import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useCrudResource } from '@/hooks/useCrudResource';
import { applyServerErrors } from '@/helpers/formErrors';
import { semesterTipFormSchema, type SemesterTipFormValues } from '@/helpers/validations/curriculum.schema';
import { createSemesterTip, deleteSemesterTip, getStudyGuide, updateSemesterTip } from '@/services/curriculum.service';
import { STUDY_RESOURCE_TYPE_LABELS, type SemesterTip, type StudyResourceType } from '@/types/curriculum.types';
import { typeLabel } from './SubjectResourcesModal';

const TYPE_OPTIONS = (Object.keys(STUDY_RESOURCE_TYPE_LABELS) as StudyResourceType[]).map((value) => ({
  value,
  label: STUDY_RESOURCE_TYPE_LABELS[value],
}));

export interface SemesterTipsModalProps {
  curriculumId: string;
  /** Semestres que tienen asignaturas en el pensum. */
  semesters: number[];
  onClose: () => void;
  onChanged?: () => void;
}

/** CRUD de los tips y recursos generales de cada semestre del pensum. */
export const SemesterTipsModal: React.FC<SemesterTipsModalProps> = ({ curriculumId, semesters, onClose, onChanged }) => {
  const guide = useAsyncResource(() => getStudyGuide(curriculumId), [curriculumId]);
  const [semester, setSemester] = useState(semesters[0] ?? 1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const crud = useCrudResource<SemesterTip>({
    destroy: (tip) => deleteSemesterTip(tip.id),
    onDeleted: () => guide.reload(),
    deletedMessage: () => 'Tip eliminado',
    deleteErrorMessage: 'No se pudo eliminar el tip',
  });

  const tips = (guide.data?.tips ?? []).filter((t) => t.semester === semester);

  const form = useForm<SemesterTipFormValues>({
    resolver: zodResolver(semesterTipFormSchema),
    values: crud.editing
      ? { semester: crud.editing.semester, type: crud.editing.type, title: crud.editing.title, url: crud.editing.url ?? '', description: crud.editing.description, order: crud.editing.order }
      : undefined,
    defaultValues: { semester, type: 'tip', title: '', url: '', description: '', order: 0 },
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  const openCreate = () => {
    crud.setIsCreating(true);
    reset({ semester, type: 'tip', title: '', url: '', description: '', order: 0 });
  };

  const submit = async (values: SemesterTipFormValues) => {
    setIsSubmitting(true);
    try {
      const payload = { ...values, url: values.url || '' };
      if (crud.editing?.id) await updateSemesterTip(crud.editing.id, payload);
      else await createSemesterTip(curriculumId, payload);
      toast.success(crud.editing ? 'Tip actualizado' : 'Tip añadido');
      crud.closeForm();
      guide.reload();
      onChanged?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const onValidSubmit = handleSubmit(async (values) => {
    try {
      await submit(values);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el tip');
    }
  });

  return (
    <Modal open onClose={onClose} size="xl" title="Tips por semestre" description="Consejos y recursos generales que aplican a todo el semestre.">
      <div className="space-y-4">
        <div className="flex items-end gap-3">
          <div className="w-44">
            <Select
              label="Semestre"
              options={semesters.map((s) => ({ value: String(s), label: `Semestre ${s}` }))}
              value={String(semester)}
              onChange={(e) => {
                setSemester(Number(e.target.value));
                crud.closeForm();
              }}
            />
          </div>
          <p className="pb-2.5 text-xs text-fg-muted">{tips.length} {tips.length === 1 ? 'tip' : 'tips'} en este semestre</p>
        </div>

        {guide.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ) : guide.error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{guide.error.message}</p>
        ) : (
          <>
            {tips.length === 0 && !crud.isCreating && !crud.editing && (
              <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-sm text-fg-muted">
                Este semestre aún no tiene tips generales. Añade consejos de estudio, fechas clave o enlaces útiles.
              </p>
            )}
            <ul className="space-y-2">
              {tips.map((tip) => (
                <li key={tip.id} className="flex items-start gap-3 rounded-xl border border-border p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{typeLabel(tip.type)}</Badge>
                      {tip.order > 0 && <span className="text-xs text-fg-muted tabular-nums">Orden {tip.order}</span>}
                    </div>
                    <p className="mt-1 font-semibold text-fg">{tip.title}</p>
                    {tip.description && <p className="mt-0.5 text-xs text-fg-muted">{tip.description}</p>}
                    {tip.url && (
                      <a href={tip.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-ceis-primary hover:underline">
                        {tip.url}
                      </a>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="sm" className="p-2" title="Editar tip" onClick={() => crud.setEditing(tip)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="p-2 hover:text-rose-600" title="Eliminar tip" onClick={() => crud.setPendingDelete(tip)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            {crud.isCreating || crud.editing ? (
              <form className="space-y-3 rounded-xl border border-border bg-surface-2/50 p-4" onSubmit={onValidSubmit} noValidate>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <Select label="Tipo" options={TYPE_OPTIONS} error={errors.type?.message} {...register('type')} />
                  <div className="sm:col-span-2">
                    <Input label="Título" error={errors.title?.message} {...register('title')} />
                  </div>
                  <Input type="number" min={0} max={999} label="Orden" error={errors.order?.message} {...register('order')} />
                </div>
                <Input label="URL (opcional)" placeholder="https://…" error={errors.url?.message} {...register('url')} />
                <Textarea label="Descripción (opcional)" rows={2} error={errors.description?.message} {...register('description')} />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={crud.closeForm} disabled={isSubmitting}>
                    Cancelar
                  </Button>
                  <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
                    {crud.editing ? 'Guardar cambios' : 'Añadir tip'}
                  </Button>
                </div>
              </form>
            ) : (
              <Button variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
                Añadir tip
              </Button>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={crud.pendingDelete !== null}
        onClose={() => crud.setPendingDelete(null)}
        onConfirm={crud.remove}
        isLoading={crud.isDeleting}
        title={`Eliminar "${crud.pendingDelete?.title}"`}
        message="Esta acción no se puede deshacer."
        confirmLabel="Eliminar tip"
      />
    </Modal>
  );
};

export default SemesterTipsModal;
