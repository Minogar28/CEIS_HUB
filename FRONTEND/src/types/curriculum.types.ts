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

// ─── Guía de estudio ─────────────────────────────────────────────────────────

export type StudyResourceType = 'video' | 'lectura' | 'tip' | 'herramienta' | 'otro';

export const STUDY_RESOURCE_TYPE_LABELS: Record<StudyResourceType, string> = {
  video: 'Video',
  lectura: 'Lectura',
  tip: 'Tip',
  herramienta: 'Herramienta',
  otro: 'Otro',
};

/** Mismo contrato que toStudyResourceDto del backend. */
export interface StudyResource {
  id: string;
  subjectId: string;
  type: StudyResourceType;
  title: string;
  url?: string;
  description: string;
  order: number;
}

export interface StudyResourcePayload {
  type: StudyResourceType;
  title: string;
  url: string;
  description: string;
  order: number;
}

/** Tip o recurso general de un semestre (sin asignatura). */
export interface SemesterTip {
  id: string;
  curriculumId: string;
  semester: number;
  type: StudyResourceType;
  title: string;
  url?: string;
  description: string;
  order: number;
}

export interface SemesterTipPayload {
  semester: number;
  type: StudyResourceType;
  title: string;
  url: string;
  description: string;
  order: number;
}

/** Asignatura dentro de la guía: lo mínimo que muestra la página pública. */
export interface GuideSubject {
  id: string;
  code: string;
  name: string;
  semester: number;
  credits: number;
  resources: StudyResource[];
}

/** GET /curricula/:idOrCode/guide — tips del semestre y recursos por asignatura. */
export interface StudyGuide {
  tips: SemesterTip[];
  subjects: GuideSubject[];
}

export interface ImportResult {
  created: number;
  updated: number;
  deleted: number;
  curriculum: Curriculum;
}

/** Error por fila de una importación (422 IMPORT_INVALID → details.errors). */
export interface ImportRowError {
  row: number;
  column: string;
  message: string;
}

