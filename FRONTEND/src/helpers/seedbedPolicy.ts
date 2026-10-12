import { PERMISSIONS } from './permissions';
import type { User } from '@/types/auth.types';
import type { Seedbed } from '@/types/seedbeds.types';

/**
 * ¿Puede este usuario administrar ESTE semillero concreto?
 *
 * Combina RBAC global (superadmin o seedbeds.update, que dan acceso a
 * cualquier semillero) con una comprobación de propiedad de recurso
 * (seedbeds.manage_own + figurar en seedbed.tutors) para el caso de un
 * docente tutor, que solo debe poder tocar el suyo.
 *
 * Esta es la ÚNICA función que debe decidir esto en toda la app — nunca
 * repitas `seedbed.tutors.some(t => t.userId === user.id)` a mano en un
 * componente, para no terminar con la regla desincronizada en dos lugares.
 *
 * Es una capa de UI: la autorización real la impone el backend en cada
 * escritura sobre /seedbeds/:id* (ver docs/API_CONTRACT.md §11).
 */
export function canManageSeedbed(
  user: User | null | undefined,
  seedbed: Pick<Seedbed, 'tutors'>
): boolean {
  if (!user) return false;
  if (user.isSuperadmin) return true;
  if (user.permissions.includes(PERMISSIONS.SEEDBEDS_UPDATE)) return true;
  if (user.permissions.includes(PERMISSIONS.SEEDBEDS_MANAGE_OWN)) {
    return seedbed.tutors.some((tutor) => tutor.userId === user.id);
  }
  return false;
}
