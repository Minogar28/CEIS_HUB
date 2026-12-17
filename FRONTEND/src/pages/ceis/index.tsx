import React from 'react';
import { Mail, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { useClientPagination } from '@/hooks/useClientPagination';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import type { BoardMember } from '@/types/ceis.types';
import { useBoardMembers } from './hooks/useBoardMembers';
import { BoardMemberFormModal } from './components/BoardMemberFormModal';

export const BoardMembers: React.FC = () => {
  const {
    members,
    isLoading,
    search,
    setSearch,
    editing,
    isCreating,
    pendingDelete,
    isDeleting,
    setEditing,
    setIsCreating,
    setPendingDelete,
    submit,
    remove,
    closeForm,
  } = useBoardMembers();
  const pagination = useClientPagination(members, 10, search);

  const columns: Column<BoardMember>[] = [
    {
      key: 'name',
      header: 'Integrante',
      render: (member) => (
        <div className="flex items-start gap-3">
          <Avatar name={member.name} src={member.avatar} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-fg">{member.name}</span>
              {member.isExecutive && (
                <Badge variant="primary" className="gap-1">
                  <ShieldCheck className="w-3 h-3" /> Ejecutivo
                </Badge>
              )}
            </div>
            <p className="text-xs text-fg-muted mt-0.5">{member.role}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'semester',
      header: 'Semestre',
      hideOnMobile: true,
      render: (member) => <span className="tabular-nums text-fg-muted">{member.semester}</span>,
    },
    {
      key: 'email',
      header: 'Correo',
      hideOnMobile: true,
      render: (member) => (
        <a
          href={`mailto:${member.email}`}
          className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-ceis-primary"
        >
          <Mail className="w-3.5 h-3.5" />
          <span className="truncate max-w-[180px]">{member.email}</span>
        </a>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (member) => (
        <div className="flex items-center justify-end gap-1">
          <Can do={PERMISSIONS.CEIS_MEMBERS_UPDATE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditing(member)}
              title="Editar integrante"
              className="p-2"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(member)}
              title="Eliminar integrante"
              className="p-2 hover:text-rose-600"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Mesa Directiva"
        description='Integrantes del CEIS que se muestran en la página pública "Sobre el CEIS".'
        actions={
          <Can do={PERMISSIONS.CEIS_MEMBERS_CREATE}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreating(true)}
            >
              Nuevo integrante
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={pagination.pageItems}
        footer={
          <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />
        }
        rowKey={(member) => member.id}
        isLoading={isLoading}
        emptyTitle="Sin integrantes registrados"
        emptyDescription="Añade el primer integrante de la Mesa Directiva."
        toolbar={
          <Input
            placeholder="Buscar por nombre, cargo o correo…"
            leftIcon={<Search className="w-4 h-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        }
      />

      {(isCreating || editing !== null) && (
        <BoardMemberFormModal member={editing} onClose={closeForm} onSubmit={submit} />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        isLoading={isDeleting}
        title={`Eliminar a "${pendingDelete?.name}"`}
        message="Esta acción no se puede deshacer. El integrante dejará de aparecer en la página pública Sobre el CEIS."
        confirmLabel="Eliminar integrante"
      />
    </>
  );
};

export default BoardMembers;
