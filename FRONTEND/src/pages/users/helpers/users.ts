import type { UserStatus } from '@/types/security.types';

export const STATUS_META: Record<
  UserStatus,
  { label: string; variant: 'success' | 'warning' | 'secondary' }
> = {
  active: { label: 'Activo', variant: 'success' },
  inactive: { label: 'Inactivo', variant: 'secondary' },
};

/** Opciones del campo "Estado" del formulario. */
export const USER_STATUS_OPTIONS = (Object.keys(STATUS_META) as UserStatus[]).map((value) => ({ value, label: STATUS_META[value].label }));

/** Filtro de la tabla: los dos estados y "todos". */
export const USER_STATUS_FILTER = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'active', label: 'Activos' },
  { value: 'inactive', label: 'Inactivos' },
];
