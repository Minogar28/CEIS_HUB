import type { AreaFilter } from '@/types/curriculum.types';

/** Las asignaturas vienen del backend (GET /api/curricula/:id). Aquí solo viven los estilos por área. */

export const AREA_FILTERS: AreaFilter[] = [
  { key: 'all', label: 'Todas las Áreas', color: '#1c8793', badgeClass: 'bg-surface-3 text-fg-muted border-border-strong' },
  { key: 'software', label: 'Ing. de Software y Programación', color: '#8b5cf6', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30' },
  { key: 'math', label: 'Matemáticas y Ciencias Básicas', color: '#3b82f6', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30' },
  { key: 'networks', label: 'Redes, Arquitectura y Hardware', color: '#10b981', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30' },
  { key: 'data', label: 'Sistemas de Información y Datos', color: '#f59e0b', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30' },
  { key: 'humanities', label: 'Gestión y Humanidades', color: '#ec4899', badgeClass: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-300 dark:border-pink-500/30' },
];
