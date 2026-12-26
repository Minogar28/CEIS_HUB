import React from 'react';
import { Mail, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { PERMISSIONS } from '@/helpers/permissions';
import { useClientPagination } from '@/hooks/useClientPagination';
import type { BoardMember } from '@/types/ceis.types';
import { useBoardMembers } from '../hooks/useBoardMembers';
import { BoardMemberFormModal } from './BoardMemberFormModal';
import { SectionHeader } from './SectionHeader';

const ACTIVE_FILTER = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Activos' },
  { value: 'inactive', label: 'Inactivos' },
];

/** Junta Directiva de un periodo. */
export const MembersSection: React.FC<{ periodId: string }> = ({ periodId }) => {
  const m = useBoardMembers(periodId);
  const pagination = useClientPagination(m.members, 8, `${m.search}|${m.status}`);
  const isFiltered = Boolean(m.search) || m.status !== 'all';

  const addButton = (
    <Can do={PERMISSIONS.CEIS_MEMBERS_CREATE}>
      <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => m.setIsCreating(true)}>
        Agregar integrante
      </Button>
    </Can>
  );

  const columns: Column<BoardMember>[] = [
    {
      key: 'name',
      header: 'Integrante',
      render: (member) => (
        <div className="flex items-center gap-3">
          <Avatar name={member.name} src={member.avatar} size="sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-fg">{member.name}</span>
              {member.isExecutive && (
                <Badge variant="primary" className="gap-1">
                  <ShieldCheck className="w-3 h-3" /> Ejecutivo
                </Badge>
              )}
              {member.isActive === false && <Badge variant="secondary" className="md:hidden">Inactivo</Badge>}
            </div>
            <p className="text-sm text-fg-muted mt-0.5">{member.role}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'semester',
      header: 'Semestre',
      hideOnMobile: true,
      render: (member) => <span className="tabular-nums text-fg-muted">{member.semester}°</span>,
    },
    {
      key: 'email',
      header: 'Correo',
      hideOnMobile: true,
      render: (member) => (
        <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-ceis-primary">
          <Mail className="w-3.5 h-3.5" />
          <span className="truncate max-w-[130px] xl:max-w-[220px]">{member.email}</span>
        </a>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      hideOnMobile: true,
      render: (member) =>
        member.isActive === false ? <Badge variant="secondary">Inactivo</Badge> : <Badge variant="success">Activo</Badge>,
    },
    {
      key: 'actions',
      header: <span className="sr-only">Acciones</span>,
      className: 'text-right w-px',
      render: (member) => (
        <div className="flex items-center justify-end gap-1">
          <Can do={PERMISSIONS.CEIS_MEMBERS_UPDATE}>
            <IconButton label="Editar integrante" onClick={() => m.setEditing(member)}>
              <Pencil className="w-4 h-4" />
            </IconButton>
          </Can>
          <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
            <IconButton label="Eliminar integrante" danger onClick={() => m.setPendingDelete(member)}>
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="junta-directiva" className="space-y-4">
      <SectionHeader id="junta-directiva" title="Junta Directiva" count={m.total} action={addButton} />
      <DataTable
        label="Junta Directiva"
        columns={columns}
        data={pagination.pageItems}
        rowKey={(member) => member.id}
        isLoading={m.isLoading}
        error={m.error}
        onRetry={m.reload}
        isFiltered={isFiltered}
        onClearFilters={() => {
          m.setSearch('');
          m.setStatus('all');
        }}
        emptyTitle="Este periodo aún no tiene junta directiva"
        emptyDescription="Agrega a la presidencia, la vicepresidencia y los demás cargos."
        toolbar={
          <TableToolbar
            search={{ value: m.search, onChange: m.setSearch, placeholder: 'Buscar por nombre, cargo o correo…' }}
            filters={[{ key: 'status', label: 'Estado', options: ACTIVE_FILTER, value: m.status, onChange: m.setStatus }]}
          />
        }
        footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
      />

      {(m.isCreating || m.editing !== null) && <BoardMemberFormModal member={m.editing} onClose={m.closeForm} onSubmit={m.submit} />}
      <ConfirmDialog
        open={m.pendingDelete !== null}
        onClose={() => m.setPendingDelete(null)}
        onConfirm={m.remove}
        isLoading={m.isDeleting}
        title={`Eliminar a "${m.pendingDelete?.name}"`}
        message="Esta acción no se puede deshacer. El integrante dejará de aparecer en la página pública Sobre el CEIS."
        confirmLabel="Eliminar integrante"
      />
    </section>
  );
};

export default MembersSection;
