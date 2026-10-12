import type { UserStatus } from '@/types/security.types';

export const STATUS_META: Record<
  UserStatus,
  { label: string; variant: 'success' | 'warning' | 'secondary' }
> = {
  active: { label: 'Activo', variant: 'success' },
  pending: { label: 'Pendiente', variant: 'warning' },
  inactive: { label: 'Inactivo', variant: 'secondary' },
};

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'active', label: 'Activos' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'inactive', label: 'Inactivos' },
];
