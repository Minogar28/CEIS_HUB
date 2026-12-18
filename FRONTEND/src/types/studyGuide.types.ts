/** Guía de estudio: módulo propio, apoyado en las asignaturas del pensum. */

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

/** GET /study-guides/:idOrCode — tips del semestre y recursos por asignatura. */
export interface StudyGuide {
  tips: SemesterTip[];
  subjects: GuideSubject[];
}
