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
import { studyResourceFormSchema, type StudyResourceFormValues } from '@/helpers/validations/curriculum.schema';
import { createStudyResource, deleteStudyResource, getStudyGuide, updateStudyResource } from '@/services/curriculum.service';
import { STUDY_RESOURCE_TYPE_LABELS, type StudyResource, type StudyResourceType } from '@/types/curriculum.types';

const TYPE_OPTIONS = (Object.keys(STUDY_RESOURCE_TYPE_LABELS) as StudyResourceType[]).map((value) => ({
  value,
  label: STUDY_RESOURCE_TYPE_LABELS[value],
}));

export const typeLabel = (type: StudyResourceType) => STUDY_RESOURCE_TYPE_LABELS[type];

interface ResourceFormProps {
  resource: StudyResource | null;
  isSubmitting: boolean;
  onSubmit: (values: StudyResourceFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Formulario de recurso/tip: lo comparten el modal de asignatura y el de tips de semestre. */
export const ResourceForm: React.FC<ResourceFormProps> = ({ resource, isSubmitting, onSubmit, onCancel }) => {
  const form = useForm<StudyResourceFormValues>({
    resolver: zodResolver(studyResourceFormSchema),
    defaultValues: resource
      ? { type: resource.type, title: resource.title, url: resource.url ?? '', description: resource.description, order: resource.order }
      : { type: 'video', title: '', url: '', description: '', order: 0 },
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const submit = async (values: StudyResourceFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar');
    }
  };

  return (
    <form className="space-y-3 rounded-xl border border-border bg-surface-2/50 p-4" onSubmit={handleSubmit(submit)} noValidate>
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
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
          {resource ? 'Guardar cambios' : 'Añadir recurso'}
        </Button>
      </div>
    </form>
  );
};

/** Lo mínimo que el modal necesita de la asignatura (Subject del editor o GuideSubject de la guía). */
export interface SubjectRef {
  id: string;
  name: string;
  code: string;
  semester: number;
  credits: number;
}

export interface SubjectResourcesModalProps {
  curriculumId: string;
  subject: SubjectRef;
  onClose: () => void;
  /** Se llama tras cada cambio para que el editor recargue si lo necesita. */
  onChanged?: () => void;
}

/** CRUD de los recursos de apoyo de una asignatura (videos, lecturas, tips, herramientas). */
export const SubjectResourcesModal: React.FC<SubjectResourcesModalProps> = ({ curriculumId, subject, onClose, onChanged }) => {
  const guide = useAsyncResource(() => getStudyGuide(curriculumId), [curriculumId]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const crud = useCrudResource<StudyResource>({
    destroy: (resource) => deleteStudyResource(resource.id),
    onDeleted: () => guide.reload(),
    deletedMessage: () => 'Recurso eliminado',
    deleteErrorMessage: 'No se pudo eliminar el recurso',
  });

  const resources = (guide.data?.subjects.find((s) => s.id === subject.id)?.resources ?? []);

  // Los errores los muestra ResourceForm con applyServerErrors
  const submit = async (values: StudyResourceFormValues) => {
    setIsSubmitting(true);
    try {
      const payload = { ...values, url: values.url || '' };
      if (crud.editing?.id) await updateStudyResource(crud.editing.id, payload);
      else await createStudyResource(subject.id, payload);
      toast.success(crud.editing ? 'Recurso actualizado' : 'Recurso añadido');
      crud.closeForm();
      guide.reload();
      onChanged?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={`Recursos de ${subject.name}`}
      description={`${subject.code} · Semestre ${subject.semester} · ${subject.credits} créditos`}
    >
      <div className="space-y-4">
        {guide.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ) : guide.error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            {guide.error.message}
          </p>
        ) : (
          <>
            {resources.length === 0 && !crud.isCreating && !crud.editing && (
              <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-sm text-fg-muted">
                Esta asignatura aún no tiene recursos. Añade videos, lecturas o tips para ayudar a quien la curse.
              </p>
            )}
            <ul className="space-y-2">
              {resources.map((resource) => (
                <li key={resource.id} className="flex items-start gap-3 rounded-xl border border-border p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{typeLabel(resource.type)}</Badge>
                      {resource.order > 0 && <span className="text-xs text-fg-muted tabular-nums">Orden {resource.order}</span>}
                    </div>
                    <p className="mt-1 font-semibold text-fg">{resource.title}</p>
                    {resource.description && <p className="mt-0.5 text-xs text-fg-muted">{resource.description}</p>}
                    {resource.url && (
                      <a href={resource.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-ceis-primary hover:underline">
                        {resource.url}
                      </a>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="sm" className="p-2" title="Editar recurso" onClick={() => crud.setEditing(resource)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="p-2 hover:text-rose-600" title="Eliminar recurso" onClick={() => crud.setPendingDelete(resource)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            {crud.isCreating || crud.editing ? (
              <ResourceForm resource={crud.editing} isSubmitting={isSubmitting} onSubmit={submit} onCancel={crud.closeForm} />
            ) : (
              <Button variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => crud.setIsCreating(true)}>
                Añadir recurso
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
        confirmLabel="Eliminar recurso"
      />
    </Modal>
  );
};

export default SubjectResourcesModal;
