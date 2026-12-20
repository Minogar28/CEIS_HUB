import { useState } from 'react';
import { toast } from 'sonner';
import { addSeedbedMember, removeSeedbedMember } from '@/services/seedbed.service';
import { ApiError } from '@/helpers/apiError';
import type { Shift } from '@/types/ceis.types';
import type { Seedbed, SeedbedMember } from '@/types/seedbeds.types';

export const EMPTY_MEMBER_DRAFT = {
  name: '',
  studentCode: '',
  semester: '1',
  /** '' = sin dato: quien administra puede no saber la jornada. */
  shift: '' as Shift | '',
  email: '',
  role: 'Investigador',
};

interface UseSeedbedMembersOptions {
  seedbedId: string;
  onChange: (seedbed: Seedbed) => void;
}

/** Alta y baja directa de integrantes (sin pasar por postulación pública). */
export function useSeedbedMembers({ seedbedId, onChange }: UseSeedbedMembersOptions) {
  const [draft, setDraft] = useState(EMPTY_MEMBER_DRAFT);
  const [isAdding, setIsAdding] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<SeedbedMember | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const addMember = async () => {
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
        shift: draft.shift || null,
        email: draft.email.trim(),
        role: draft.role.trim() || 'Investigador',
      });
      onChange(updated);
      setDraft(EMPTY_MEMBER_DRAFT);
      toast.success(`${draft.name} añadido al semillero`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo añadir el integrante');
    } finally {
      setIsAdding(false);
    }
  };

  const removeMember = async () => {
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

  return {
    draft,
    setDraft,
    isAdding,
    pendingRemove,
    setPendingRemove,
    isRemoving,
    addMember,
    removeMember,
  };
}
