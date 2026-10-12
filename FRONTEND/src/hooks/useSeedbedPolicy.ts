import { useAuth } from '@/hooks/useAuth';
import { canManageSeedbed } from '@/helpers/seedbedPolicy';
import type { Seedbed } from '@/types/seedbeds.types';

/**
 * Envoltorio de hook sobre canManageSeedbed(), mismo patrón que usePermissions().
 * Úsalo en cualquier componente que necesite saber si el usuario actual puede
 * administrar un semillero concreto (no confundir con hasPermission, que es global).
 */
export function useSeedbedPolicy(seedbed: Pick<Seedbed, 'tutors'> | null | undefined) {
  const { user } = useAuth();
  return { canManage: !!seedbed && canManageSeedbed(user, seedbed) };
}
