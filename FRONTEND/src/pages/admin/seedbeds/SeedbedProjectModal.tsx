import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { ApiError } from '@/lib/apiError';
import type { SeedbedProject } from '@/types/seedbed.types';

const STATUS_OPTIONS = [
  { value: 'propuesto', label: 'Propuesto' },
  { value: 'en_curso', label: 'En curso' },
  { value: 'finalizado', label: 'Finalizado' },
];

export interface SeedbedProjectDraft {
  title: string;
  description: string;
  year: string;
  status: SeedbedProject['status'];
}

export interface SeedbedProjectModalProps {
  /** null = creación. */
  project: SeedbedProject | null;
  onClose: () => void;
  onSubmit: (draft: SeedbedProjectDraft) => Promise<void>;
}

const toDraft = (project: SeedbedProject | null): SeedbedProjectDraft =>
  project
    ? {
        title: project.title,
        description: project.description,
        year: String(project.year),
        status: project.status,
      }
    : { title: '', description: '', year: String(new Date().getFullYear()), status: 'propuesto' };

/**
 * El componente se monta al abrirse (la página lo renderiza condicionalmente),
 * por lo que el estado inicial se toma del proyecto sin necesidad de un efecto.
 */
export const SeedbedProjectModal: React.FC<SeedbedProjectModalProps> = ({
  project,
  onClose,
  onSubmit,
}) => {
  const [draft, setDraft] = useState<SeedbedProjectDraft>(() => toDraft(project));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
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

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      dismissible={!isSubmitting}
      title={project ? 'Editar proyecto' : 'Nuevo proyecto'}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            {project ? 'Guardar cambios' : 'Crear proyecto'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Título"
          placeholder="Plataforma CEIS HUB"
          value={draft.title}
          error={errors.title}
          onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
        />
        <Textarea
          label="Descripción"
          placeholder="En qué consiste el proyecto"
          rows={3}
          value={draft.description}
          error={errors.description}
          onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Año"
            inputMode="numeric"
            value={draft.year}
            error={errors.year}
            onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value }))}
          />
          <Select
            label="Estado"
            options={STATUS_OPTIONS}
            value={draft.status}
            onChange={(e) =>
              setDraft((d) => ({ ...d, status: e.target.value as SeedbedProject['status'] }))
            }
          />
        </div>
      </div>
    </Modal>
  );
};

export default SeedbedProjectModal;
