import { useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/helpers/apiError';
import type { SeedbedProject, SeedbedProjectDraft } from '@/types/seedbeds.types';
import { toProjectDraft } from '../helpers/seedbeds';

interface UseSeedbedProjectModalOptions {
  /** null = creación. */
  project: SeedbedProject | null;
  onSubmit: (draft: SeedbedProjectDraft) => Promise<void>;
}

/**
 * Borrador + validación del modal de proyecto. El componente se monta al
 * abrirse (la página lo renderiza condicionalmente), por lo que el estado
 * inicial se toma del proyecto sin necesidad de un efecto.
 */
export function useSeedbedProjectModal({ project, onSubmit }: UseSeedbedProjectModalOptions) {
  const [draft, setDraft] = useState<SeedbedProjectDraft>(() => toProjectDraft(project));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (draft.title.trim().length < 3) nextErrors.title = 'Ingresa un título de al menos 3 caracteres';
    if (draft.description.trim().length < 10) {
      nextErrors.description = 'Describe brevemente el proyecto (mínimo 10 caracteres)';
    }
    if (!/^\d{4}$/.test(draft.year)) nextErrors.year = 'Ingresa un año válido';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ ...draft, title: draft.title.trim(), description: draft.description.trim() });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo guardar el proyecto');
    } finally {
      setIsSubmitting(false);
    }
  };

  return { draft, setDraft, errors, isSubmitting, submit };
}
