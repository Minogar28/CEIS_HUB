import React from 'react';
import { CalendarRange, Mail, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { RepresentativesGrid } from '@/components/ceis/RepresentativesGrid';
import { formatDate, cn } from '@/helpers/utils';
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
import { useBoardPeriods } from './hooks/useBoardPeriods';
import { useRepresentatives } from './hooks/useRepresentatives';
import { PeriodFormModal } from './components/PeriodFormModal';
import { RepresentativeFormModal } from './components/RepresentativeFormModal';
import { BoardMemberFormModal } from './components/BoardMemberFormModal';

export const BoardMembers: React.FC = () => {
  const periods = useBoardPeriods();
  const periodId = periods.selected?.id ?? null;
  const reps = useRepresentatives(periodId, periods.reload);
  const [tab, setTab] = React.useState<'members' | 'representatives'>('members');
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
  } = useBoardMembers(periodId, periods.reload);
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
      key: 'status',
      header: 'Estado',
      render: (member) =>
        member.isActive === false ? <Badge variant="secondary">Inactivo</Badge> : <Badge variant="success">Activo</Badge>,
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

  const period = periods.selected;
  const periodOptions = periods.periods.map((p) => ({ value: p.id, label: p.isCurrent ? `${p.name} (vigente)` : p.name }));

  return (
    <>
      <PageHeader
        title="Mesa Directiva"
        description="Periodos, integrantes y representantes por semestre. En la página pública solo aparecen los activos del periodo vigente."
        actions={
          <Can do={PERMISSIONS.CEIS_MEMBERS_CREATE}>
            <Button variant="outline" size="sm" leftIcon={<CalendarRange className="w-4 h-4" />} onClick={() => periods.setIsCreating(true)}>
              Nuevo periodo
            </Button>
            {tab === 'members' && period && (
              <Button variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsCreating(true)}>
                Nuevo integrante
              </Button>
            )}
          </Can>
        }
      />

      {!periods.isLoading && periods.periods.length === 0 ? (
        <EmptyState
          icon={<CalendarRange className="h-6 w-6" />}
          title="Aún no hay periodos"
          description="Crea el periodo de la mesa directiva (por ejemplo 2025-2026) y márcalo como vigente."
        />
      ) : (
        <>
          <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                aria-label="Periodo"
                options={periodOptions}
                value={period?.id ?? ''}
                onChange={(e) => periods.select(e.target.value)}
                className="sm:w-60"
              />
              {period && (
                <span className="text-xs text-fg-muted tabular-nums">
                  {formatDate(period.startDate)}
                  {period.endDate ? ` – ${formatDate(period.endDate)}` : ' – sin fecha de cierre'}
                </span>
              )}
              {period?.isCurrent && <Badge variant="success">Vigente</Badge>}
            </div>
            {period && (
              <div className="flex gap-1">
                <Can do={PERMISSIONS.CEIS_MEMBERS_UPDATE}>
                  <Button variant="ghost" size="sm" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => periods.setEditing(period)}>
                    Editar periodo
                  </Button>
                </Can>
                <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
                  <Button variant="ghost" size="sm" className="hover:text-rose-600" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => periods.setPendingDelete(period)}>
                    Eliminar
                  </Button>
                </Can>
              </div>
            )}
          </Card>

          <div role="tablist" aria-label="Sección" className="mb-4 inline-flex rounded-xl bg-surface-3 p-1">
            {([
              ['members', `Integrantes (${period?.membersCount ?? 0})`],
              ['representatives', `Representantes por semestre (${period?.representativesCount ?? 0})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer',
                  tab === key ? 'bg-surface text-fg shadow-xs' : 'text-fg-muted hover:text-fg'
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'representatives' ? (
            <Card className="p-5">
              <p className="mb-4 text-sm text-fg-muted">Toca un semestre para asignar o editar a su representante. Los inactivos se ven atenuados.</p>
              <Can do={PERMISSIONS.CEIS_MEMBERS_UPDATE} fallback={<RepresentativesGrid representatives={reps.representatives} />}>
                <RepresentativesGrid representatives={reps.representatives} onSlotClick={reps.setEditing} />
              </Can>
            </Card>
          ) : (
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
          )}
        </>
      )}

      {(periods.isCreating || periods.editing) && (
        <PeriodFormModal period={periods.editing} onClose={periods.closeForm} onSubmit={periods.submit} />
      )}
      {reps.editing && (
        <RepresentativeFormModal
          slot={reps.editing}
          onClose={() => reps.setEditing(null)}
          onSubmit={reps.submit}
          onDelete={(rep) => {
            reps.setEditing(null);
            reps.setPendingDelete(rep);
          }}
        />
      )}
      <ConfirmDialog
        open={reps.pendingDelete !== null}
        onClose={() => reps.setPendingDelete(null)}
        onConfirm={reps.remove}
        isLoading={reps.isDeleting}
        title={`Quitar a ${reps.pendingDelete?.name ?? ''}`}
        message="El semestre quedará sin representante en este periodo."
        confirmLabel="Quitar representante"
      />
      <ConfirmDialog
        open={periods.pendingDelete !== null}
        onClose={() => periods.setPendingDelete(null)}
        onConfirm={periods.remove}
        isLoading={periods.isDeleting}
        title={`Eliminar el periodo ${periods.pendingDelete?.name ?? ''}`}
        message="Se eliminarán también sus integrantes y representantes. Esta acción no se puede deshacer."
        confirmLabel="Eliminar periodo"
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
