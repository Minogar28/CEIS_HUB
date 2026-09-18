import React, { useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { addSeedbedMember, removeSeedbedMember } from '@/services/seedbedService';
import { ApiError } from '@/lib/apiError';
import type { Seedbed, SeedbedMember } from '@/types/seedbed.types';

const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));

const EMPTY_DRAFT = { name: '', studentCode: '', semester: '1', email: '', role: 'Investigador' };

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
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [isAdding, setIsAdding] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<SeedbedMember | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleAdd = async () => {
    if (!draft.name.trim() || !draft.studentCode.trim() || !draft.email.trim()) {
      toast.error('Completa nombre, código y correo del integrante');
      return;
    }

    setIsAdding(true);
    try {
      const updated = await addSeedbedMember(seedbedId, {
        name: draft.name.trim(),
        studentCode: draft.studentCode.trim(),
        semester: Number(draft.semester),
        email: draft.email.trim(),
        role: draft.role.trim() || 'Investigador',
      });
      onChange(updated);
      setDraft(EMPTY_DRAFT);
      toast.success(`${draft.name} añadido al semillero`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo añadir el integrante');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemove = async () => {
    if (!pendingRemove) return;
    setIsRemoving(true);
    try {
      const updated = await removeSeedbedMember(seedbedId, pendingRemove.id);
      onChange(updated);
      toast.success(`${pendingRemove.name} fue retirado del semillero`);
      setPendingRemove(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo quitar al integrante');
    } finally {
      setIsRemoving(false);
    }
  };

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
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 border border-border"
            >
              <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center text-xs font-bold">
                {member.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-fg truncate">{member.name}</p>
                <p className="text-xs text-fg-muted truncate">
                  {member.role} · Semestre {member.semester} · {member.studentCode}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPendingRemove(member)}
                title="Quitar integrante"
                className="p-2 shrink-0 hover:text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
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
            onClick={handleAdd}
            className="shrink-0"
          >
            Añadir
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={pendingRemove !== null}
        onClose={() => setPendingRemove(null)}
        onConfirm={handleRemove}
        isLoading={isRemoving}
        title={`Quitar a "${pendingRemove?.name}"`}
        message="Dejará de aparecer como integrante de este semillero. Esta acción no se puede deshacer."
        confirmLabel="Quitar"
      />
    </Card>
  );
};

export default SeedbedMembersSection;
