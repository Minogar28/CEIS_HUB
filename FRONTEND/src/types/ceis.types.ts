export interface BoardMember {
  id: string;
  /** Periodo de la junta al que pertenece. */
  periodId?: string;
  name: string;
  role: string;
  semester: number;
  email: string;
  bio: string;
  avatar?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  isExecutive?: boolean;
  /** Inactivo = no se muestra en la página pública. */
  isActive?: boolean;
  /** Posición en el organigrama (menor = primero). */
  order: number;
  /** Solo para quien gestiona la junta: código estudiantil (clave inicial) y si ya tiene cuenta. */
  studentCode?: string;
  hasAccount?: boolean;
  /** En la respuesta de crear/editar: true si se le acaba de crear la cuenta. */
  accountCreated?: boolean;
}

/** Periodo de la Junta Directiva (ej. 2025-2026). Solo uno vigente. */
export interface BoardPeriod {
  id: string;
  name: string;
  /** AAAA-MM-DD */
  startDate: string;
  endDate: string | null;
  description: string;
  /** Fotos de grupo del periodo, en orden (en "Sobre el CEIS" salen en carrusel). */
  groupPhotos: string[];
  isCurrent: boolean;
  membersCount?: number;
  representativesCount?: number;
}

export type Shift = 'day' | 'night';

export const SHIFT_LABELS: Record<Shift, string> = { day: 'Jornada diurna', night: 'Jornada nocturna' };

/** Tope por semestre y periodo, sumando jornadas. Lo aplica BACKEND/src/Services/SemesterRepresentative */
export const MAX_REPRESENTATIVES_PER_SEMESTER = 4;
export const SEMESTERS = Array.from({ length: 10 }, (_, i) => i + 1);

/** Representante estudiantil de un semestre (1-10) en una jornada. */
export interface SemesterRepresentative {
  id: string;
  periodId: string;
  semester: number;
  shift: Shift;
  name: string;
  email?: string;
  photo?: string;
  isActive: boolean;
  /** Solo para quien gestiona la junta: código estudiantil (clave inicial) y si ya tiene cuenta. */
  studentCode?: string;
  hasAccount?: boolean;
  /** En la respuesta de crear/editar: true si se le acaba de crear la cuenta. */
  accountCreated?: boolean;
}

/** GET /ceis/board-periods/current — lo que ve el público. */
export interface CurrentBoard {
  period: BoardPeriod | null;
  members: BoardMember[];
  representatives: SemesterRepresentative[];
}
