/** Clave de una entrada del catálogo `curriculum_areas`. */
export type KnowledgeArea = string;

/** Mismo contrato que BACKEND/src/Mappers/curriculum.js (toSubjectDto). */
export interface Subject {
  /** Ausente en datos que no vienen del backend. */
  id?: string;
  code: string;
  name: string;
  semester: number;
  credits: number;
  area: KnowledgeArea;
  areaLabel: string;
  /** Códigos de asignaturas del mismo pensum. */
  prerequisites: string[];
  /** Derivado por el backend: asignaturas que la tienen como prerrequisito. */
  unlocks: string[];
  description: string;
  syllabusSummary?: string[];
  isElective?: boolean;
}

/** Jornada del pensum (mismos valores que los representantes de semestre). */
export type CurriculumShift = 'day' | 'night';
export const CURRICULUM_SHIFT_LABELS: Record<CurriculumShift, string> = { day: 'Diurna', night: 'Nocturna' };

/** Versión del plan de estudios. Puede haber varias vigentes a la vez. */
export interface Curriculum {
  id: string;
  name: string;
  code: string;
  /** Año de creación. */
  year: number;
  shift: CurriculumShift;
  description: string;
  isCurrent: boolean;
  subjectsCount: number;
  totalCredits: number;
  /** Solo en GET /curricula/:idOrCode. */
  subjects?: Subject[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CurriculumPayload {
  name: string;
  code: string;
  year: number;
  shift: CurriculumShift;
  description: string;
  isCurrent: boolean;
}

export interface SubjectPayload {
  code: string;
  name: string;
  semester: number;
  credits: number;
  area: KnowledgeArea;
  description: string;
  isElective: boolean;
  syllabusSummary: string[];
  prerequisites: string[];
}

export type ImportMode = 'merge' | 'replace';

export interface ImportResult {
  created: number;
  updated: number;
  deleted: number;
  /** Recursos de la guía de estudio que se fueron con las asignaturas eliminadas. */
  deletedResources: number;
  curriculum: Curriculum;
}

/** Vista previa (dryRun) de una importación: qué pasaría, sin guardar nada. */
export interface ImportPreview {
  dryRun: true;
  created: number;
  updated: number;
  deleted: number;
  deletedResources: number;
  removedSubjects: { code: string; name: string; resources: number }[];
}

/** Error por fila de una importación (422 IMPORT_INVALID → details.errors). */
export interface ImportRowError {
  row: number;
  column: string;
  message: string;
}

