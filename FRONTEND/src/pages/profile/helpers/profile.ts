import type { Credential } from '@/helpers/credentialImage';
import type { User } from '@/types/auth.types';

/**
 * Cargo que aparece en la credencial, o null si la cuenta no es del CEIS.
 * La tienen los administradores y quienes ocupan un cargo en el periodo vigente.
 */
export function credentialTitle(user: User): string | null {
  if (user.ceisMembership) return user.ceisMembership.title;
  if (user.isSuperadmin) return 'Superadministrador';
  return user.roles.find((role) => role.slug === 'admin-ceis')?.name ?? null;
}

export function toCredential(user: User): Credential | null {
  const title = credentialTitle(user);
  if (!title) return null;
  return {
    name: user.name,
    title,
    photo: user.avatarUrl ?? user.ceisMembership?.photo,
    idLabel: user.studentCode ? 'Código estudiantil' : 'Usuario',
    idValue: user.studentCode ?? user.username ?? user.email.split('@')[0],
    period: user.ceisMembership?.period.name ?? String(new Date().getFullYear()),
  };
}

export const roleNames = (user: User): string =>
  user.isSuperadmin ? 'Superadministrador' : user.roles.map((role) => role.name).join(', ') || 'Sin rol';
