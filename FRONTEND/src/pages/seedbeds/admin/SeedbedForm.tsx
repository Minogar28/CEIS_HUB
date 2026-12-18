import React from 'react';
import { Controller } from 'react-hook-form';
import { Save } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { AttachmentsField } from '@/components/media/AttachmentsField';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { ROUTES } from '@/routes/routes';
import { useSeedbedForm } from '../hooks/useSeedbedForm';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { SEEDBED_FORM_STATUS_OPTIONS } from '../helpers/seedbedForm';
import { FormSection } from '../components/FormSection';
import { SeedbedTutorsSection } from '../components/SeedbedTutorsSection';
import { SeedbedMembersSection } from '../components/SeedbedMembersSection';
import { SeedbedProjectsSection } from '../components/SeedbedProjectsSection';

export const SeedbedForm: React.FC = () => {
  const lineOptions = useCatalogOptions('research_lines');
  const {
    id,
    isEditing,
    isLoading,
    seedbed,
    setSeedbed,
    tutors,
    setTutors,
    canManage,
    canEditTutors,
    form,
    submit,
    pendingFiles,
    setPendingFiles,
  } = useSeedbedForm();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  if (isLoading || (isEditing && seedbed && !canManage)) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <PageHeader
        title={isEditing ? 'Editar semillero' : 'Nuevo semillero'}
        description="Los datos marcados aparecerán en la ficha pública del semillero."
        backTo={ROUTES.adminSeedbeds}
        actions={
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            leftIcon={<Save className="w-4 h-4" />}
          >
            {isEditing ? 'Guardar cambios' : 'Crear semillero'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          <FormSection title="Identidad" hint="Cómo se presenta el semillero en el sitio.">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Nombre del semillero"
                placeholder="Semillero de Ingeniería de Software"
                className="sm:col-span-2"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Sigla"
                placeholder="SIDCA"
                error={errors.acronym?.message}
                {...register('acronym')}
              />
            </div>

            <Select
              label="Línea de investigación"
              options={lineOptions}
              placeholder={lineOptions.length ? 'Selecciona una línea' : 'Crea las líneas en Catálogos'}
              error={errors.researchLine?.message}
              {...register('researchLine')}
            />

            <Textarea
              label="Resumen"
              placeholder="Una o dos frases que describan el enfoque del semillero"
              rows={2}
              maxLength={220}
              showCount
              error={errors.description?.message}
              {...register('description')}
            />

            <Textarea
              label="Descripción extendida"
              placeholder="Objetivos, metodología, líneas de trabajo y proyección del semillero"
              rows={6}
              error={errors.fullDescription?.message}
              {...register('fullDescription')}
            />

            <Controller
              control={control}
              name="logoUrl"
              render={({ field }) => (
                <ImageUploadField
                  variant="logo"
                  label="Logo del semillero"
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  name={form.getValues('acronym') || form.getValues('name')}
                  error={errors.logoUrl?.message}
                  hint="Preferible PNG con fondo transparente. Máximo 5 MB."
                />
              )}
            />
          </FormSection>

          <FormSection title="Documentos" hint="Reglamento, convocatorias, presentaciones… Se publican en la ficha del semillero.">
            <AttachmentsField
              entity="seedbeds"
              entityId={seedbed?.id}
              pending={pendingFiles}
              onPendingChange={setPendingFiles}
              disabled={isSubmitting}
            />
          </FormSection>

          <FormSection title="Estado y cupos">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Estado"
                options={SEEDBED_FORM_STATUS_OPTIONS}
                error={errors.status?.message}
                {...register('status')}
              />
              <Input
                label="Fecha de fundación"
                type="date"
                error={errors.foundedAt?.message}
                {...register('foundedAt')}
              />
              <Input
                label="Cupos"
                inputMode="numeric"
                placeholder="Sin límite"
                helperText="Vacío = sin límite"
                error={errors.capacity?.message}
                {...register('capacity')}
              />
            </div>
          </FormSection>
        </div>

        <div className="space-y-4">
          <SeedbedTutorsSection
            tutors={tutors}
            onChange={setTutors}
            currentSeedbedId={id}
            readOnly={!canEditTutors}
          />

          <FormSection title="Responsables">
            <Input
              label="Estudiante líder"
              placeholder="Nombres y apellidos"
              error={errors.leaderName?.message}
              {...register('leaderName')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Código estudiantil"
                inputMode="numeric"
                placeholder="0222010045"
                error={errors.leaderStudentCode?.message}
                {...register('leaderStudentCode')}
              />
              <Input
                label="Correo del líder"
                type="email"
                placeholder="lider@unicartagena.edu.co"
                error={errors.leaderEmail?.message}
                {...register('leaderEmail')}
              />
            </div>
          </FormSection>

          <FormSection title="Reuniones y contacto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Horario"
                placeholder="Miércoles 4:00 p.m. a 6:00 p.m."
                error={errors.meetingSchedule?.message}
                {...register('meetingSchedule')}
              />
              <Input
                label="Lugar"
                placeholder="Sala de Sistemas 2"
                error={errors.meetingPlace?.message}
                {...register('meetingPlace')}
              />
            </div>
            <Input
              label="Correo de contacto"
              type="email"
              placeholder="semillero@unicartagena.edu.co"
              error={errors.contactEmail?.message}
              {...register('contactEmail')}
            />
            <Input
              label="Etiquetas"
              placeholder="software, calidad, ágil"
              helperText="Sepáralas con comas"
              error={errors.tags?.message}
              {...register('tags')}
            />
          </FormSection>

          <FormSection title="Redes (opcional)">
            <Input
              label="Instagram"
              placeholder="https://instagram.com/…"
              error={errors.instagram?.message}
              {...register('instagram')}
            />
            <Input
              label="GitHub"
              placeholder="https://github.com/…"
              error={errors.github?.message}
              {...register('github')}
            />
            <Input
              label="Sitio web"
              placeholder="https://…"
              error={errors.website?.message}
              {...register('website')}
            />
          </FormSection>

          {/* Integrantes y proyectos solo aplican a un semillero que ya existe */}
          {seedbed && (
            <>
              <SeedbedMembersSection
                seedbedId={seedbed.id}
                members={seedbed.members}
                onChange={setSeedbed}
              />
              <SeedbedProjectsSection
                seedbedId={seedbed.id}
                projects={seedbed.projects}
                onChange={setSeedbed}
              />
            </>
          )}
        </div>
      </div>
    </form>
  );
};

export default SeedbedForm;
