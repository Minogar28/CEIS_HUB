import { useState } from 'react';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useCrudResource } from '@/hooks/useCrudResource';
import {
  createEvent,
  deleteEvent,
  listEvents,
  updateEvent,
  type ListEventsParams,
} from '@/services/event.service';
import { uploadPendingAttachments } from '@/services/media.service';
import { splitList } from '@/helpers/formErrors';
import type { EventFormValues } from '@/helpers/validations/event.schema';
import type { AcademicEvent, EventPayload } from '@/types/events.types';

const toPayload = (v: EventFormValues): EventPayload => ({
  title: v.title,
  type: v.type,
  status: v.status,
  startDate: v.startDate,
  endDate: v.endDate || null,
  time: v.time,
  location: v.location,
  isVirtual: v.isVirtual,
  virtualLink: v.isVirtual ? v.virtualLink : '',
  description: v.description,
  fullDescription: v.fullDescription,
  imageUrl: v.imageUrl,
  capacity: v.capacity ? Number(v.capacity) : null,
  speaker: v.speakerName
    ? { name: v.speakerName, role: v.speakerRole, organization: v.speakerOrganization || undefined }
    : null,
  requirements: v.requirements
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean),
  tags: splitList(v.tags),
});

/** Listado paginado + CRUD de eventos del panel. */
export function useEventsAdmin() {
  const list = usePaginatedList<AcademicEvent, ListEventsParams>(listEvents, {
    sortBy: 'startDate',
    sortDir: 'desc',
    type: 'all',
    status: 'all',
  });
  const crud = useCrudResource<AcademicEvent>({
    destroy: (event) => deleteEvent(event.id),
    onDeleted: list.refresh,
    deletedMessage: () => 'Evento eliminado',
    deleteErrorMessage: 'No se pudo eliminar el evento',
  });
  const { editing, closeForm } = crud;
  const [viewingRegistrations, setViewingRegistrations] = useState<AcademicEvent | null>(null);

  const submit = async (values: EventFormValues, pendingFiles: File[] = []) => {
    const payload = toPayload(values);
    if (editing) {
      await updateEvent(editing.id, payload);
      toast.success('Evento actualizado');
    } else {
      const created = await createEvent(payload);
      const failed = pendingFiles.length ? await uploadPendingAttachments('events', created.id, pendingFiles) : 0;
      if (failed) toast.warning(`Evento creado, pero ${failed} adjunto(s) no se pudieron subir. Edítalo para reintentar.`);
      else toast.success('Evento creado');
    }
    closeForm();
    list.refresh();
  };

  return { ...crud, list, viewingRegistrations, setViewingRegistrations, submit };
}
