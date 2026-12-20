import { Pagination } from '@/components/ui/Pagination';
import { useClientPagination } from '@/hooks/useClientPagination';
import { Avatar } from '@/components/ui/Avatar';
import React from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Seedbed, SeedbedMember } from '@/types/seedbeds.types';
import { useSeedbedMembers } from '../hooks/useSeedbedMembers';
import { SEMESTER_OPTIONS } from '../helpers/apply.schema';
import { SHIFT_OPTIONS, shiftLabel } from '@/helpers/shift';
import type { Shift } from '@/types/ceis.types';
import { IconButton } from '@/components/ui/IconButton';

export interface SeedbedMembersSectionProps {
  seedbedId: string;
  members: SeedbedMember[];
  onChange: (seedbed: Seedbed) => void;
}

/**
 * Añade o quita integrantes directamente (sin pasar por el flujo de
 * postulación pública). Solo visible cuando quien administra el semillero es
 * admin o su propio tutor — el gating vive en SeedbedForm.tsx.
 */
export const SeedbedMembersSection: React.FC<SeedbedMembersSectionProps> = ({
  seedbedId,
  members,
  onChange,
}) => {
  const {
    draft,
    setDraft,
    isAdding,
    pendingRemove,
    setPendingRemove,
    isRemoving,
    addMember,
    removeMember,
  } = useSeedbedMembers({ seedbedId, onChange });
  const pagination = useClientPagination(members, 6);

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-fg">Integrantes</h3>
        <p className="text-xs text-fg-muted mt-0.5">
          Estudiantes que forman parte del semillero. También se suman automáticamente al
          aprobar una postulación.
        </p>
      </div>

      {members.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="w-6 h-6" />}
          title="Sin integrantes todavía"
          className="py-8"
        />
      ) : (
        <div className="space-y-2 mb-4">
          {pagination.pageItems.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 border border-border"
            >
              <Avatar name={member.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-fg truncate">{member.name}</p>
                <p className="text-xs text-fg-muted truncate">
                  {[member.role, `Semestre ${member.semester}`, member.shift && shiftLabel(member.shift), member.studentCode].filter(Boolean).join(' · ')}
                </p>
              </div>
              <IconButton label="Quitar integrante" danger className="shrink-0" onClick={() => setPendingRemove(member)}>
                <Trash2 className="w-4 h-4" />
              </IconButton>
            </div>
          ))}
          <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />
        </div>
      )}

      <div className="pt-4 border-t border-border space-y-3">
        <p className="text-xs font-semibold text-fg">Añadir integrante</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            placeholder="Nombre completo"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
          <Input
            placeholder="Código estudiantil"
            inputMode="numeric"
            value={draft.studentCode}
            onChange={(e) => setDraft((d) => ({ ...d, studentCode: e.target.value }))}
          />
          <Input
            placeholder="Correo institucional"
            type="email"
            value={draft.email}
            onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
          />
          <Select
            options={SEMESTER_OPTIONS}
            value={draft.semester}
            onChange={(e) => setDraft((d) => ({ ...d, semester: e.target.value }))}
          />
          <Select
            aria-label="Jornada"
            options={[{ value: '', label: 'Jornada sin especificar' }, ...SHIFT_OPTIONS]}
            value={draft.shift}
            onChange={(e) => setDraft((d) => ({ ...d, shift: e.target.value as Shift | '' }))}
          />
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Rol dentro del semillero (Líder, Investigador…)"
            value={draft.role}
            onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isAdding}
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={addMember}
            className="shrink-0"
          >
            Añadir
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={pendingRemove !== null}
        onClose={() => setPendingRemove(null)}
        onConfirm={removeMember}
        isLoading={isRemoving}
        title={`Quitar a "${pendingRemove?.name}"`}
        message="Dejará de aparecer como integrante de este semillero. Esta acción no se puede deshacer."
        confirmLabel="Quitar"
      />
    </Card>
  );
};

export default SeedbedMembersSection;
