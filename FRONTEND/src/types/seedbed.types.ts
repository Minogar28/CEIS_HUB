/** Estado del semillero dentro del programa de investigación. */
export type SeedbedStatus = 'activo' | 'inactivo' | 'en_formacion';

/** Línea de investigación a la que se adscribe el semillero. */
export type ResearchLine =
  | 'Ingeniería de Software'
  | 'Inteligencia Artificial'
  | 'Ciencia de Datos'
  | 'Redes y Telecomunicaciones'
  | 'Ciberseguridad'
  | 'Sistemas Embebidos'
  | 'Realidad Extendida'
  | 'Informática Educativa';

export interface SeedbedMember {
  id: string;
  name: string;
  studentCode: string;
  semester: number;
  email: string;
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

  /** Docente tutor responsable ante la facultad. */
  tutor: {
    name: string;
    email: string;
    department?: string;
  };
  /** Estudiante que lidera el semillero. */
  leader: {
    name: string;
    studentCode: string;
    email: string;
  };
  members: SeedbedMember[];

  status: SeedbedStatus;
  foundedAt: string;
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
  tutor: Seedbed['tutor'];
  leader: Seedbed['leader'];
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

export const RESEARCH_LINES: ResearchLine[] = [
  'Ingeniería de Software',
  'Inteligencia Artificial',
  'Ciencia de Datos',
  'Redes y Telecomunicaciones',
  'Ciberseguridad',
  'Sistemas Embebidos',
  'Realidad Extendida',
  'Informática Educativa',
];
