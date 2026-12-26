import React from 'react';
import { AttachmentList } from '@/components/media/AttachmentList';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { useClientPagination } from '@/hooks/useClientPagination';
import type { Seedbed } from '@/types/seedbeds.types';
import { PROJECT_STATUS_LABEL } from '../helpers/seedbeds';

/** Documentos públicos del semillero; no se muestra si no hay. */
export const AttachmentCard: React.FC<{ seedbedId: string }> = ({ seedbedId }) => (
  <Card className="p-6 sm:p-8 has-[section]:block hidden">
    <AttachmentList entity="seedbeds" entityId={seedbedId} />
  </Card>
);

export const ProjectsCard: React.FC<{ projects: Seedbed['projects'] }> = ({ projects }) => {
  const pagination = useClientPagination(projects, 4);
  return (
    <Card className="p-6 sm:p-8">
      <h2 className="text-lg font-bold text-fg mb-4">
        Proyectos <span className="text-sm font-normal text-fg-muted tabular-nums">({projects.length})</span>
      </h2>
      <div className="space-y-3">
        {pagination.pageItems.map((project) => (
          <div key={project.id} className="p-4 rounded-xl bg-surface-2 border border-border">
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <h3 className="text-sm font-semibold text-fg">{project.title}</h3>
              <Badge variant={project.status === 'finalizado' ? 'secondary' : 'success'} className="shrink-0">
                {PROJECT_STATUS_LABEL[project.status] ?? project.status}
              </Badge>
            </div>
            <p className="text-sm text-fg-muted">{project.description}</p>
            <p className="text-sm text-fg-subtle mt-2 tabular-nums">{project.year}</p>
          </div>
        ))}
      </div>
      <Pagination
        className="mt-4"
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
      />
    </Card>
  );
};

export const MembersCard: React.FC<{
  members: Seedbed['members'];
  capacity: number | null;
}> = ({ members, capacity }) => {
  const pagination = useClientPagination(members, 8);
  return (
    <Card className="p-6 sm:p-8">
      <h2 className="text-lg font-bold text-fg mb-4">
        Integrantes{' '}
        <span className="text-sm font-normal text-fg-muted tabular-nums">
          ({members.length}
          {capacity !== null && ` de ${capacity}`})
        </span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pagination.pageItems.map((member) => (
          <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 border border-border">
            <Avatar name={member.name} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-fg truncate">{member.name}</p>
              <p className="text-sm text-fg-muted truncate">
                {member.role} · Semestre {member.semester}
              </p>
            </div>
          </div>
        ))}
      </div>
      <Pagination
        className="mt-4"
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
      />
    </Card>
  );
};
