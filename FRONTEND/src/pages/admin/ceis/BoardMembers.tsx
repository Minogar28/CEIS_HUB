import React, { useEffect, useState } from 'react';
import { Mail, Pencil, Plus, Search, ShieldCheck, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Can } from '@/components/auth/Can';
import {
  createBoardMember,
  deleteBoardMember,
  listBoardMembers,
  updateBoardMember,
} from '@/services/ceisService';
import { PERMISSIONS } from '@/lib/permissions';
import type { BoardMember } from '@/types/ceis.types';
import { ApiError, toApiError } from '@/lib/apiError';
import { BoardMemberFormModal, type BoardMemberFormValues } from './BoardMemberFormModal';

export const BoardMembers: React.FC = () => {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const [editing, setEditing] = useState<BoardMember | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoardMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const refresh = () => setReloadToken((n) => n + 1);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    listBoardMembers()
      .then((data) => {
        if (!cancelled) setMembers(data);
      })
      .catch((error) => {
        if (!cancelled) toast.error(toApiError(error).message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const filtered = members.filter((m) => {
    const needle = search.toLowerCase().trim();
    if (!needle) return true;
    return (
      m.name.toLowerCase().includes(needle) ||
      m.role.toLowerCase().includes(needle) ||
      m.email.toLowerCase().includes(needle)
    );
  });

  const handleSubmit = async (values: BoardMemberFormValues) => {
    const payload = {
      name: values.name,
      role: values.role,
      semester: values.semester,
      email: values.email,
      bio: values.bio,
      githubUrl: values.githubUrl || undefined,
      linkedinUrl: values.linkedinUrl || undefined,
      isExecutive: values.isExecutive,
    };

    if (editing) {
      await updateBoardMember(editing.id, payload);
      toast.success(`Integrante "${values.name}" actualizado`);
    } else {
      await createBoardMember(payload);
      toast.success(`Integrante "${values.name}" añadido`);
    }
    setEditing(null);
    setIsCreating(false);
    refresh();
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteBoardMember(pendingDelete.id);
      toast.success(`Integrante "${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el integrante');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<BoardMember>[] = [
    {
      key: 'name',
      header: 'Integrante',
      render: (member) => (
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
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
        data={filtered}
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
        <BoardMemberFormModal
          member={editing}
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
        title={`Eliminar a "${pendingDelete?.name}"`}
        message="Esta acción no se puede deshacer. El integrante dejará de aparecer en la página pública Sobre el CEIS."
        confirmLabel="Eliminar integrante"
      />
    </>
  );
};

export default BoardMembers;
