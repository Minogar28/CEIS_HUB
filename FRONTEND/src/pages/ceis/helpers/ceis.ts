import type { BoardMember } from '@/types/ceis.types';

/** Filtra integrantes por nombre, cargo o correo. */
export function filterMembers(members: BoardMember[], search: string): BoardMember[] {
  const needle = search.toLowerCase().trim();
  if (!needle) return members;
  return members.filter(
    (m) =>
      m.name.toLowerCase().includes(needle) ||
      m.role.toLowerCase().includes(needle) ||
      m.email.toLowerCase().includes(needle)
  );
}
