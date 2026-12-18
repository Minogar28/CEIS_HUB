import { includesText } from '@/helpers/text';
import {
  MAX_REPRESENTATIVES_PER_SEMESTER,
  SEMESTERS,
  type BoardMember,
  type BoardPeriod,
  type SemesterRepresentative,
} from '@/types/ceis.types';

/** Filtra integrantes por estado y por nombre, cargo o correo. */
export function filterMembers(members: BoardMember[], search: string, status: string): BoardMember[] {
  return members.filter(
    (m) =>
      (status === 'all' || (m.isActive === false) === (status === 'inactive')) && includesText(search, m.name, m.role, m.email)
  );
}

export function filterPeriods(periods: BoardPeriod[], search: string, status: string): BoardPeriod[] {
  return periods.filter((p) => (status === 'all' || p.isCurrent === (status === 'current')) && includesText(search, p.name, p.description));
}

export interface SemesterRow {
  semester: number;
  representatives: SemesterRepresentative[];
  /** Cupos libres contando ambas jornadas, aunque el filtro oculte alguna. */
  free: number;
}

/** Una fila por semestre (1-10), también los vacíos. */
export function bySemester(representatives: SemesterRepresentative[], shift: string): SemesterRow[] {
  return SEMESTERS.map((semester) => {
    const all = representatives.filter((r) => r.semester === semester);
    return {
      semester,
      representatives: shift === 'all' ? all : all.filter((r) => r.shift === shift),
      free: Math.max(0, MAX_REPRESENTATIVES_PER_SEMESTER - all.length),
    };
  });
}

/** Aviso tras registrar a alguien a quien se le creó su cuenta. */
export const ACCOUNT_CREATED =
  "Se creó su cuenta: entra con su correo y su código estudiantil, y deberá cambiar la clave al ingresar.";
