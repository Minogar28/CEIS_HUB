import React, { useState } from 'react';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  createSeedbedProject,
  deleteSeedbedProject,
  updateSeedbedProject,
} from '@/services/seedbedService';
import { ApiError } from '@/lib/apiError';
import type { Seedbed, SeedbedProject } from '@/types/seedbed.types';
import { SeedbedProjectModal, type SeedbedProjectDraft } from './SeedbedProjectModal';

const STATUS_LABEL: Record<SeedbedProject['status'], string> = {
  en_curso: 'En curso',
  finalizado: 'Finalizado',
  propuesto: 'Propuesto',
};

const STATUS_VARIANT: Record<SeedbedProject['status'], 'success' | 'secondary' | 'warning'> = {
  en_curso: 'success',
  finalizado: 'secondary',
  propuesto: 'warning',
};

export interface SeedbedProjectsSectionProps {
  seedbedId: string;
  projects: SeedbedProject[];
  onChange: (seedbed: Seedbed) => void;
}

export const SeedbedProjectsSection: React.FC<SeedbedProjectsSectionProps> = ({
  seedbedId,
  projects,
  onChange,
}) => {
  const [editing, setEditing] = useState<SeedbedProject | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SeedbedProject | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmit = async (draft: SeedbedProjectDraft) => {
    const payload = { title: draft.title, description: draft.description, year: Number(draft.year), status: draft.status };

    const updated = editing
      ? await updateSeedbedProject(seedbedId, editing.id, payload)
      : await createSeedbedProject(seedbedId, payload);

    onChange(updated);
    toast.success(editing ? 'Proyecto actualizado' : 'Proyecto creado');
    setEditing(null);
    setIsCreating(false);
  };

  const handleDelete = async () => {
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

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-fg">Proyectos</h3>
          <p className="text-xs text-fg-muted mt-0.5">
            Se muestran en la ficha pública del semillero.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsCreating(true)}
        >
          Nuevo
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon={<FolderKanban className="w-6 h-6" />} title="Sin proyectos todavía" className="py-8" />
      ) : (
        <div className="space-y-2">
          {projects.map((project) => (
            <div key={project.id} className="p-3 rounded-xl bg-surface-2 border border-border">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-fg">{project.title}</p>
                    <Badge variant={STATUS_VARIANT[project.status]}>
                      {STATUS_LABEL[project.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-fg-muted mt-1">{project.description}</p>
                  <p className="text-xs text-fg-subtle mt-1">{project.year}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditing(project)}
                    title="Editar proyecto"
                    className="p-2"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPendingDelete(project)}
                    title="Eliminar proyecto"
                    className="p-2 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(isCreating || editing !== null) && (
        <SeedbedProjectModal
          project={editing}
          onClose={() => {
            setIsCreating(false);
            setEditing(null);
          }}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.title}"`}
        message="Dejará de aparecer en la ficha pública del semillero. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
      />
    </Card>
  );
};

export default SeedbedProjectsSection;
