import type { Shift } from './ceis.types';

/** Estado del semillero dentro del programa de investigación. */
export type SeedbedStatus = 'activo' | 'inactivo' | 'en_formacion';

/** Línea de investigación: nombre de una entrada del catálogo `research_lines`. */
export type ResearchLine = string;

/**
 * `studentCode`, `email` y `shift` solo llegan a quien administra el semillero: la ficha
 * pública no los publica (el código es la clave inicial de la cuenta del estudiante).
 */
export interface SeedbedMember {
  id: string;
  name: string;
  studentCode?: string;
  semester: number;
  email?: string;
  shift?: Shift;
  /** Rol dentro del semillero: 'Líder', 'Investigador', 'Auxiliar'… */
  role: string;
  joinedAt: string;
}

export interface SeedbedProject {
  id: string;
  title: string;
  description: string;
  year: number;
  status: 'en_curso' | 'finalizado' | 'propuesto';
}

/**
 * Un docente tutor asignado al semillero. `userId` es el vínculo real con la
 * cuenta (se usa para la política de autorización, ver src/lib/seedbedPolicy.ts);
 * name/email son una copia de conveniencia para no tener que resolver el
 * usuario solo para pintar la ficha pública. `department` se captura al
 * momento de la asignación, no viene del perfil del usuario — un profesor no
 * tiene "departamento" en su cuenta, puede variar según a qué semillero tutora.
 */
export interface SeedbedTutor {
  userId: string;
  name: string;
  email: string;
  department?: string;
}

export interface Seedbed {
  id: string;
  name: string;
  /** Sigla o acrónimo del semillero (SIDCA, GIMATICA…). */
  acronym: string;
  slug: string;
  researchLine: ResearchLine;
  description: string;
  /** Descripción extendida para la página de detalle. */
  fullDescription: string;

  /**
   * Docentes tutores responsables ante la facultad. Un semillero puede tener
   * varios; cada profesor, a lo sumo, tutora un semillero (por eso el vínculo
   * vive como tutoredSeedbedId en el usuario, no en una tabla intermedia).
   */
  tutors: SeedbedTutor[];
  /** Docentes a cargo por nombre; se muestran mientras no haya tutores con cuenta. */
  teachers?: string[];
  /** Estudiante que lidera el semillero; código y correo solo para quien lo administra. */
  leader: {
    name: string;
    studentCode?: string;
    email?: string;
  };
  members: SeedbedMember[];

  status: SeedbedStatus;
  /** Ausente si no se conoce. */
  foundedAt?: string;
  /** Cupos totales ofertados; null = sin límite definido. */
  capacity: number | null;

  meetingSchedule: string;
  meetingPlace: string;
  contactEmail: string;
  socialLinks?: {
    instagram?: string;
    github?: string;
    website?: string;
  };

  projects: SeedbedProject[];
  logoUrl?: string;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

/** Campos que envía el formulario de creación/edición. */
export interface SeedbedPayload {
  name: string;
  acronym: string;
  researchLine: ResearchLine;
  description: string;
  fullDescription: string;
  /** El formulario solo manda ids; el backend/mock resuelve nombre y correo. */
  tutorUserIds: string[];
  /** Departamento opcional por tutor, indexado por userId. */
  tutorDepartments?: Record<string, string>;
  leader: { name: string; studentCode: string; email: string };
  status: SeedbedStatus;
  foundedAt: string;
  capacity: number | null;
  meetingSchedule: string;
  meetingPlace: string;
  contactEmail: string;
  socialLinks?: Seedbed['socialLinks'];
  tags: string[];
  logoUrl?: string;
}

/** Payload para añadir un integrante directamente (fuera del flujo de postulación). */
export interface AddSeedbedMemberPayload {
  name: string;
  studentCode: string;
  semester: number;
  email: string;
  role: string;
  /** Opcional: quien administra puede no saberla. */
  shift?: Shift | null;
}

/** Payload para crear o editar un proyecto asociado al semillero. */
export type SeedbedProjectPayload = Omit<SeedbedProject, 'id'>;

/** Estado local (string) del formulario de proyecto antes de enviar. */
export interface SeedbedProjectDraft {
  title: string;
  description: string;
  year: string;
  status: SeedbedProject['status'];
}

export type ApplicationStatus = 'pendiente' | 'aprobada' | 'rechazada';

/** Postulación de un estudiante a un semillero. */
export interface SeedbedApplication {
  id: string;
  seedbedId: string;
  seedbedName: string;
  applicantName: string;
  applicantEmail: string;
  studentCode: string;
  semester: number;
  /** Ausente en las postulaciones anteriores a la jornada. */
  shift?: Shift;
  motivation: string;
  status: ApplicationStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface SeedbedApplicationPayload {
  seedbedId: string;
  applicantName: string;
  applicantEmail: string;
  studentCode: string;
  semester: number;
  shift: Shift;
  motivation: string;
}

export interface SeedbedFilters {
  researchLine?: ResearchLine | 'all';
  status?: SeedbedStatus | 'all';
}

export const SEEDBED_STATUS_LABEL: Record<SeedbedStatus, string> = {
  activo: 'Activo',
  inactivo: 'Inactivo',
  en_formacion: 'En formación',
};

