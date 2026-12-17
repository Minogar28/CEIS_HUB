export interface BoardMember {
  id: string;
  /** Periodo de la mesa al que pertenece. */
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
}

/** Periodo de la Mesa Directiva (ej. 2025-2026). Solo uno vigente. */
export interface BoardPeriod {
  id: string;
  name: string;
  /** AAAA-MM-DD */
  startDate: string;
  endDate: string | null;
  description: string;
  groupPhoto?: string;
  isCurrent: boolean;
  membersCount?: number;
  representativesCount?: number;
}

export type Shift = 'day' | 'night';

export const SHIFT_LABELS: Record<Shift, string> = { day: 'Jornada diurna', night: 'Jornada nocturna' };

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
}

/** GET /ceis/board-periods/current — lo que ve el público. */
export interface CurrentBoard {
  period: BoardPeriod | null;
  members: BoardMember[];
  representatives: SemesterRepresentative[];
}

export interface Committee {
  id: string;
  name: string;
  leader: string;
  description: string;
  responsibilities: string[];
  iconName: string;
}

export interface Directorate {
  id: string;
  name: string;
  logoUrl: string;
  description: string;
}

export interface CouncilDocument {
  id: string;
  title: string;
  category: 'Estatutos' | 'Reglamentos' | 'Actas' | 'Guías';
  date: string;
  fileSize: string;
  downloadUrl: string;
  description: string;
}
