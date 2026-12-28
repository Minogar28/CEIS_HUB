import React from 'react';
import { Moon, Plus, Sun } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { PERMISSIONS } from '@/helpers/permissions';
import { cn } from '@/helpers/utils';
import { useClientPagination } from '@/hooks/useClientPagination';
import { usePermissions } from '@/hooks/usePermissions';
import { MAX_REPRESENTATIVES_PER_SEMESTER, SEMESTERS, SHIFT_LABELS, type SemesterRepresentative } from '@/types/ceis.types';
import type { SemesterRow } from '../helpers/ceis';
import { useRepresentatives } from '../hooks/useRepresentatives';
import { RepresentativeFormModal } from './RepresentativeFormModal';
import { SectionHeader } from './SectionHeader';

const SHIFT_OPTIONS = [{ value: 'all', label: 'Todas' }, ...Object.entries(SHIFT_LABELS).map(([value, label]) => ({ value, label }))];

const RepresentativeChip: React.FC<{ rep: SemesterRepresentative; onEdit?: () => void }> = ({ rep, onEdit }) => {
  const Icon = rep.shift === 'day' ? Sun : Moon;
  const content = (
    <>
      <Avatar name={rep.name} src={rep.photo} size="xs" />
      <span className="min-w-0 text-left">
        <span className="block max-w-40 truncate xl:max-w-56 text-sm font-medium text-fg">{rep.name}</span>
        <span className="flex items-center gap-1 text-xs text-fg-muted">
          <Icon className="h-3 w-3" aria-hidden /> {rep.shift === 'day' ? 'Diurna' : 'Nocturna'}
          {!rep.isActive && ' · Inactivo'}
        </span>
      </span>
    </>
  );
  const base = cn('flex items-center gap-2 rounded-xl border border-border bg-surface-2 py-1.5 pl-1.5 pr-3', !rep.isActive && 'border-dashed');
  if (!onEdit) return <div className={base}>{content}</div>;
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={`Editar a ${rep.name}, ${SHIFT_LABELS[rep.shift].toLowerCase()}`}
      className={cn(base, 'cursor-pointer transition-colors hover:border-ceis-primary/50 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary')}
    >
      {content}
    </button>
  );
};

/** Representantes del periodo: una fila por semestre con sus ocho cupos. */
export const RepresentativesSection: React.FC<{ periodId: string }> = ({ periodId }) => {
  const r = useRepresentatives(periodId);
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission(PERMISSIONS.CEIS_MEMBERS_UPDATE);
  const pagination = useClientPagination(r.semesters, 5);
  const firstFree = r.semesters.find((s) => s.free > 0);

  const columns: Column<SemesterRow>[] = [
    {
      key: 'semester',
      header: 'Semestre',
      className: 'w-px whitespace-nowrap',
      render: (row) => <span className="font-semibold tabular-nums text-fg">{row.semester}°</span>,
    },
    {
      key: 'representatives',
      primary: true,
      header: 'Representantes',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          {row.representatives.map((rep) => (
            <RepresentativeChip key={rep.id} rep={rep} onEdit={canEdit ? () => r.setDraft({ semester: rep.semester, representative: rep }) : undefined} />
          ))}
          {row.free > 0 && (
            <Can do={PERMISSIONS.CEIS_MEMBERS_CREATE} fallback={row.representatives.length === 0 ? <span className="text-fg-muted">Sin asignar</span> : null}>
              <button
                type="button"
                onClick={() => r.setDraft({ semester: row.semester })}
                aria-label={`Agregar representante de ${row.semester}° semestre`}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-dashed border-border-strong px-3 text-xs font-medium text-fg-muted transition-colors cursor-pointer hover:border-ceis-primary/60 hover:text-ceis-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary"
              >
                <Plus className="h-4 w-4" /> Agregar
              </button>
            </Can>
          )}
        </div>
      ),
    },
    {
      key: 'used',
      header: 'Cupo',
      className: 'w-px whitespace-nowrap text-right',
      render: (row) => (
        <span className={cn('tabular-nums', row.free === 0 ? 'font-semibold text-fg' : 'text-fg-muted')}>
          {MAX_REPRESENTATIVES_PER_SEMESTER - row.free} de {MAX_REPRESENTATIVES_PER_SEMESTER}
        </span>
      ),
    },
  ];

  return (
    <section aria-labelledby="representantes" className="space-y-4">
      <SectionHeader
        id="representantes"
        title="Representantes por semestre"
        count={`${r.total} de ${SEMESTERS.length * MAX_REPRESENTATIVES_PER_SEMESTER}`}
        action={
          firstFree && (
            <Can do={PERMISSIONS.CEIS_MEMBERS_CREATE}>
              <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => r.setDraft({ semester: firstFree.semester })}>
                Agregar representante
              </Button>
            </Can>
          )
        }
      />
      <DataTable
        label="Representantes por semestre"
        columns={columns}
        data={pagination.pageItems}
        rowKey={(row) => String(row.semester)}
        isLoading={r.isLoading}
        error={r.error}
        onRetry={r.reload}
        toolbar={
          <TableToolbar filters={[{ key: 'shift', label: 'Jornada', options: SHIFT_OPTIONS, value: r.shift, onChange: r.setShift }]} />
        }
        footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
      />

      {r.draft && (
        <RepresentativeFormModal
          draft={r.draft}
          fullSemesters={r.full}
          takenEmails={r.takenEmails}
          onClose={() => r.setDraft(null)}
          onSubmit={r.submit}
          onDelete={(rep) => {
            r.setDraft(null);
            r.setPendingDelete(rep);
          }}
        />
      )}
      <ConfirmDialog
        open={r.pendingDelete !== null}
        onClose={() => r.setPendingDelete(null)}
        onConfirm={r.remove}
        isLoading={r.isDeleting}
        title={`Quitar a ${r.pendingDelete?.name ?? ''}`}
        message={`Se libera un cupo de ${r.pendingDelete?.semester ?? ''}° semestre en este periodo.`}
        confirmLabel="Quitar representante"
      />
    </section>
  );
};

export default RepresentativesSection;
