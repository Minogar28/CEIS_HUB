import {
  RESEARCH_LINES,
  type ApplicationStatus,
  type SeedbedProject,
  type SeedbedProjectDraft,
  type SeedbedStatus,
} from '@/types/seedbeds.types';

export const STATUS_VARIANT: Record<SeedbedStatus, 'success' | 'warning' | 'secondary'> = {
  activo: 'success',
  en_formacion: 'warning',
  inactivo: 'secondary',
};

export const RESEARCH_LINE_FILTERS = ['all', ...RESEARCH_LINES] as const;

export const RESEARCH_LINE_OPTIONS = [
  { value: 'all', label: 'Todas las líneas' },
  ...RESEARCH_LINES.map((line) => ({ value: line, label: line })),
];

export const SEEDBED_STATUS_OPTIONS = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'activo', label: 'Activos' },
  { value: 'en_formacion', label: 'En formación' },
  { value: 'inactivo', label: 'Inactivos' },
];

export const PROJECT_STATUS_LABEL: Record<string, string> = {
  en_curso: 'En curso',
  finalizado: 'Finalizado',
  propuesto: 'Propuesto',
};

export const PROJECT_STATUS_VARIANT: Record<
  SeedbedProject['status'],
  'success' | 'secondary' | 'warning'
> = {
  en_curso: 'success',
  finalizado: 'secondary',
  propuesto: 'warning',
};

export const PROJECT_STATUS_OPTIONS = [
  { value: 'propuesto', label: 'Propuesto' },
  { value: 'en_curso', label: 'En curso' },
  { value: 'finalizado', label: 'Finalizado' },
];

export const toProjectDraft = (project: SeedbedProject | null): SeedbedProjectDraft =>
  project
    ? {
        title: project.title,
        description: project.description,
        year: String(project.year),
        status: project.status,
      }
    : { title: '', description: '', year: String(new Date().getFullYear()), status: 'propuesto' };

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; variant: 'warning' | 'success' | 'danger' }
> = {
  pendiente: { label: 'Pendiente', variant: 'warning' },
  aprobada: { label: 'Aprobada', variant: 'success' },
  rechazada: { label: 'Rechazada', variant: 'danger' },
};

export const APPLICATION_STATUS_OPTIONS = [
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'aprobada', label: 'Aprobadas' },
  { value: 'rechazada', label: 'Rechazadas' },
  { value: 'all', label: 'Todas' },
];
