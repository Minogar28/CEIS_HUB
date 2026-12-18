import type { ContactMessageStatus } from '@/types/contact.types';

export const CONTACT_STATUS_META: Record<
  ContactMessageStatus,
  { label: string; variant: 'info' | 'secondary' | 'success' }
> = {
  nuevo: { label: 'Nuevo', variant: 'info' },
  leido: { label: 'Leído', variant: 'success' },
  archivado: { label: 'Archivado', variant: 'secondary' },
};

export const CONTACT_STATUS_FILTER = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'nuevo', label: 'Nuevos' },
  { value: 'leido', label: 'Leídos' },
  { value: 'archivado', label: 'Archivados' },
];
