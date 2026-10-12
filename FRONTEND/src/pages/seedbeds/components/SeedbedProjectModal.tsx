import React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import type { SeedbedProject, SeedbedProjectDraft } from '@/types/seedbeds.types';
import { useSeedbedProjectModal } from '../hooks/useSeedbedProjectModal';
import { PROJECT_STATUS_OPTIONS } from '../helpers/seedbeds';

export type { SeedbedProjectDraft };

export interface SeedbedProjectModalProps {
  /** null = creación. */
  project: SeedbedProject | null;
  onClose: () => void;
  onSubmit: (draft: SeedbedProjectDraft) => Promise<void>;
}

export const SeedbedProjectModal: React.FC<SeedbedProjectModalProps> = ({
  project,
  onClose,
  onSubmit,
}) => {
  const { draft, setDraft, errors, isSubmitting, submit } = useSeedbedProjectModal({
    project,
    onSubmit,
  });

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
          <Button variant="primary" size="sm" onClick={submit} isLoading={isSubmitting}>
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
            options={PROJECT_STATUS_OPTIONS}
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
