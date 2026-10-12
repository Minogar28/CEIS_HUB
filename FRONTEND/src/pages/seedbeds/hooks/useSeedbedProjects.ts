import { useState } from 'react';
import { toast } from 'sonner';
import {
  createSeedbedProject,
  deleteSeedbedProject,
  updateSeedbedProject,
} from '@/services/seedbed.service';
import { ApiError } from '@/helpers/apiError';
import type { Seedbed, SeedbedProject, SeedbedProjectDraft } from '@/types/seedbeds.types';

interface UseSeedbedProjectsOptions {
  seedbedId: string;
  onChange: (seedbed: Seedbed) => void;
}

/** CRUD de los proyectos del semillero (crear/editar desde el modal, borrar). */
export function useSeedbedProjects({ seedbedId, onChange }: UseSeedbedProjectsOptions) {
  const [editing, setEditing] = useState<SeedbedProject | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SeedbedProject | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeModal = () => {
    setIsCreating(false);
    setEditing(null);
  };

  const saveProject = async (draft: SeedbedProjectDraft) => {
    const payload = {
      title: draft.title,
      description: draft.description,
      year: Number(draft.year),
      status: draft.status,
    };

    const updated = editing
      ? await updateSeedbedProject(seedbedId, editing.id, payload)
      : await createSeedbedProject(seedbedId, payload);

    onChange(updated);
    toast.success(editing ? 'Proyecto actualizado' : 'Proyecto creado');
    closeModal();
  };

  const deleteProject = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      const updated = await deleteSeedbedProject(seedbedId, pendingDelete.id);
      onChange(updated);
      toast.success('Proyecto eliminado');
      setPendingDelete(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el proyecto');
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    editing,
    setEditing,
    isCreating,
    setIsCreating,
    isModalOpen: isCreating || editing !== null,
    closeModal,
    pendingDelete,
    setPendingDelete,
    isDeleting,
    saveProject,
    deleteProject,
  };
}
