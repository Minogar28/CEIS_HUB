import { Pagination } from '@/components/ui/Pagination';
import { useClientPagination } from '@/hooks/useClientPagination';
import React from 'react';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Seedbed, SeedbedProject } from '@/types/seedbeds.types';
import { useSeedbedProjects } from '../hooks/useSeedbedProjects';
import { PROJECT_STATUS_LABEL, PROJECT_STATUS_VARIANT } from '../helpers/seedbeds';
import { SeedbedProjectModal } from './SeedbedProjectModal';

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
  const {
    editing,
    setEditing,
    setIsCreating,
    isModalOpen,
    closeModal,
    pendingDelete,
    setPendingDelete,
    isDeleting,
    saveProject,
    deleteProject,
  } = useSeedbedProjects({ seedbedId, onChange });
  const pagination = useClientPagination(projects, 5);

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
          {pagination.pageItems.map((project) => (
            <div key={project.id} className="p-3 rounded-xl bg-surface-2 border border-border">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-fg">{project.title}</p>
                    <Badge variant={PROJECT_STATUS_VARIANT[project.status]}>
                      {PROJECT_STATUS_LABEL[project.status]}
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
          <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />
        </div>
      )}

      {isModalOpen && (
        <SeedbedProjectModal project={editing} onClose={closeModal} onSubmit={saveProject} />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={deleteProject}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.title}"`}
        message="Dejará de aparecer en la ficha pública del semillero. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
      />
    </Card>
  );
};

export default SeedbedProjectsSection;
