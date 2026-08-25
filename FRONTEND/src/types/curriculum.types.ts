export type KnowledgeArea =
  | 'software'
  | 'math'
  | 'networks'
  | 'data'
  | 'humanities';

export interface Subject {
  code: string;
  name: string;
  semester: number;
  credits: number;
  area: KnowledgeArea;
  areaLabel: string;
  prerequisites: string[]; // Códigos de materias requeridas
  unlocks: string[]; // Códigos de materias que habilita
  description: string;
  syllabusSummary?: string[];
  isElective?: boolean;
}

export interface AreaFilter {
  key: KnowledgeArea | 'all';
  label: string;
  color: string;
  badgeClass: string;
}
