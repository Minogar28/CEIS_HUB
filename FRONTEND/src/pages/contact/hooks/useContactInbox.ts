import { useState } from 'react';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { usePermissions } from '@/hooks/usePermissions';
import {
  listContactMessages,
  updateContactMessageStatus,
  type ListContactParams,
} from '@/services/contact.service';
import { ApiError } from '@/helpers/apiError';
import { PERMISSIONS } from '@/helpers/permissions';
import type { ContactMessage, ContactMessageStatus } from '@/types/contact.types';

/** Bandeja de mensajes del formulario de contacto. */
export function useContactInbox() {
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.CONTACT_UPDATE);
  const list = usePaginatedList<ContactMessage, ListContactParams>(listContactMessages, {
    sortBy: 'createdAt',
    sortDir: 'desc',
    status: 'nuevo',
  });
  const [reading, setReading] = useState<ContactMessage | null>(null);

  const setStatus = async (message: ContactMessage, status: ContactMessageStatus, silent = false) => {
    try {
      const updated = await updateContactMessageStatus(message.id, status);
      if (!silent) toast.success(status === 'archivado' ? 'Mensaje archivado' : 'Estado actualizado');
      setReading((current) => (current?.id === updated.id ? updated : current));
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo actualizar el mensaje');
    }
  };

  /** Abrir un mensaje nuevo lo marca como leído. */
  const open = (message: ContactMessage) => {
    setReading(message);
    if (canManage && message.status === 'nuevo') void setStatus(message, 'leido', true);
  };

  return { list, reading, canManage, open, close: () => setReading(null), setStatus };
}
