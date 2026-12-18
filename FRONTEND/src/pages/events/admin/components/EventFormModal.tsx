import React, { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AttachmentsField } from '@/components/media/AttachmentsField';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/helpers/formErrors';
import { eventFormSchema, type EventFormValues } from '@/helpers/validations/event.schema';
import type { AcademicEvent } from '@/types/events.types';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { EVENT_STATUS_OPTIONS } from '../helpers/eventsAdmin';

export interface EventFormModalProps {
  /** null = creación. */
  event: AcademicEvent | null;
  onClose: () => void;
  onSubmit: (values: EventFormValues, pendingFiles: File[]) => Promise<void>;
}

const toFormValues = (e: AcademicEvent | null): EventFormValues => ({
  title: e?.title ?? '',
  type: e?.type ?? '',
  status: e?.status ?? 'open',
  startDate: e?.startDate ?? '',
  endDate: e?.endDate ?? '',
  time: e?.time ?? '',
  location: e?.location ?? '',
  isVirtual: Boolean(e?.isVirtual),
  virtualLink: e?.virtualLink ?? '',
  description: e?.description ?? '',
  fullDescription: e?.fullDescription ?? '',
  imageUrl: e?.imageUrl ?? '',
  capacity: e?.capacity ? String(e.capacity) : '',
  speakerName: e?.speaker?.name ?? '',
  speakerRole: e?.speaker?.role ?? '',
  speakerOrganization: e?.speaker?.organization ?? '',
  requirements: (e?.requirements ?? []).join('\n'),
  tags: (e?.tags ?? []).join(', '),
});

export const EventFormModal: React.FC<EventFormModalProps> = ({ event, onClose, onSubmit }) => {
  const typeOptions = useCatalogOptions('event_types');
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: toFormValues(event),
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const isVirtual = useWatch({ control, name: 'isVirtual' });
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const submit = async (values: EventFormValues) => {
    try {
      await onSubmit(values, pendingFiles);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el evento');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      dismissible={!isSubmitting}
      title={event ? 'Editar evento' : 'Nuevo evento'}
      description="Solo los eventos con estado «Inscripciones abiertas» aceptan inscripciones."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {event ? 'Guardar cambios' : 'Crear evento'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImageUploadField
              variant="cover"
              label="Imagen del evento"
              value={field.value}
              onChange={field.onChange}
              error={errors.imageUrl?.message}
              hint="Póster o foto de portada. PNG, JPG o WebP, máximo 5 MB."
            />
          )}
        />
        <Input label="Título" error={errors.title?.message} {...register('title')} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label="Tipo"
            options={typeOptions}
            placeholder={typeOptions.length ? 'Selecciona' : 'Crea tipos en Catálogos'}
            error={errors.type?.message}
            {...register('type')}
          />
          <Select label="Estado" options={EVENT_STATUS_OPTIONS} {...register('status')} />
          <Input
            label="Cupos"
            inputMode="numeric"
            placeholder="Sin límite"
            error={errors.capacity?.message}
            {...register('capacity')}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input label="Fecha de inicio" type="date" error={errors.startDate?.message} {...register('startDate')} />
          <Input
            label="Fecha de fin"
            type="date"
            helperText="Opcional, para eventos de varios días"
            error={errors.endDate?.message}
            {...register('endDate')}
          />
          <Input label="Horario" placeholder="08:00 AM - 05:00 PM" error={errors.time?.message} {...register('time')} />
        </div>
        <Input label="Lugar" placeholder="Auditorio, sede…" error={errors.location?.message} {...register('location')} />
        <Controller
          control={control}
          name="isVirtual"
          render={({ field }) => (
            <Switch checked={field.value} onChange={field.onChange} label="Evento virtual o híbrido" />
          )}
        />
        {isVirtual && (
          <Input
            label="Enlace de conexión"
            placeholder="https://meet…"
            error={errors.virtualLink?.message}
            {...register('virtualLink')}
          />
        )}
        <Textarea label="Descripción corta" rows={2} error={errors.description?.message} {...register('description')} />
        <Textarea
          label="Descripción completa"
          rows={5}
          error={errors.fullDescription?.message}
          {...register('fullDescription')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input label="Ponente" placeholder="Opcional" error={errors.speakerName?.message} {...register('speakerName')} />
          <Input label="Cargo del ponente" {...register('speakerRole')} />
          <Input label="Organización" {...register('speakerOrganization')} />
        </div>
        <Textarea
          label="Requisitos"
          rows={3}
          placeholder="Uno por línea"
          error={errors.requirements?.message}
          {...register('requirements')}
        />
        <Input label="Etiquetas" placeholder="Separadas por comas" error={errors.tags?.message} {...register('tags')} />
        <AttachmentsField
          entity="events"
          entityId={event?.id}
          pending={pendingFiles}
          onPendingChange={setPendingFiles}
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default EventFormModal;
