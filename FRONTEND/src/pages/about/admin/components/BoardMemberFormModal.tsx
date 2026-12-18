import React from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/helpers/formErrors';
import { boardMemberSchema, type BoardMemberFormValues } from '@/helpers/validations/boardMember.schema';
import type { BoardMember } from '@/types/ceis.types';

export interface BoardMemberFormModalProps {
  /** null = creación. */
  member: BoardMember | null;
  onClose: () => void;
  onSubmit: (values: BoardMemberFormValues) => Promise<void>;
}

const toForm = (member: BoardMember | null): BoardMemberFormValues => ({
  name: member?.name ?? '',
  role: member?.role ?? '',
  semester: member?.semester ?? 1,
  email: member?.email ?? '',
  studentCode: member?.studentCode ?? '',
  bio: member?.bio ?? '',
  avatar: member?.avatar ?? '',
  githubUrl: member?.githubUrl ?? '',
  linkedinUrl: member?.linkedinUrl ?? '',
  isExecutive: member?.isExecutive ?? false,
  isActive: member?.isActive ?? true,
});

export const BoardMemberFormModal: React.FC<BoardMemberFormModalProps> = ({ member, onClose, onSubmit }) => {
  const form = useForm<BoardMemberFormValues>({ resolver: zodResolver(boardMemberSchema), defaultValues: toForm(member) });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const [name, bio] = useWatch({ control, name: ['name', 'bio'] });

  const submit = async (values: BoardMemberFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el integrante');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      dismissible={!isSubmitting}
      title={member ? `Editar integrante: ${member.name}` : 'Nuevo integrante'}
      description="Estos datos se muestran públicamente en la página “Sobre el CEIS”."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {member ? 'Guardar cambios' : 'Agregar integrante'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Controller
          control={control}
          name="avatar"
          render={({ field }) => (
            <ImageUploadField
              label="Foto de perfil"
              value={field.value}
              onChange={field.onChange}
              name={name}
              error={errors.avatar?.message}
              hint="Cuadrada y de frente se ve mejor. PNG, JPG o WebP, máximo 5 MB."
              disabled={isSubmitting}
            />
          )}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Nombre completo" placeholder="Nombre y apellidos" error={errors.name?.message} {...register('name')} />
          <Input label="Cargo en el CEIS" placeholder="Presidente / Vicepresidenta / Delegado..." error={errors.role?.message} {...register('role')} />
          <Input label="Correo institucional" type="email" placeholder="nombre@unicartagena.edu.co" error={errors.email?.message} {...register('email')} />
          <Input label="Semestre" type="number" min={1} max={12} error={errors.semester?.message} {...register('semester')} />
          <Input
            label="Código estudiantil"
            inputMode="numeric"
            helperText={member?.hasAccount ? 'Ya tiene cuenta (rol Miembro CEIS).' : 'Es la contraseña inicial de la cuenta que se le crea.'}
            error={errors.studentCode?.message}
            {...register('studentCode')}
          />
        </div>

        <Textarea
          label="Biografía breve"
          placeholder="Describe su rol y enfoque dentro del consejo estudiantil"
          rows={3}
          maxLength={280}
          showCount
          error={errors.bio?.message}
          {...register('bio')}
          value={bio}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="GitHub (opcional)" placeholder="https://github.com/usuario" error={errors.githubUrl?.message} {...register('githubUrl')} />
          <Input label="LinkedIn (opcional)" placeholder="https://linkedin.com/in/usuario" error={errors.linkedinUrl?.message} {...register('linkedinUrl')} />
        </div>

        <div className="space-y-3 rounded-xl bg-surface-3 p-3">
          <Controller
            control={control}
            name="isExecutive"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onChange={field.onChange}
                label="Miembro ejecutivo"
                description="Se resalta como parte del núcleo directivo (Presidencia, Vicepresidencia, Secretaría)"
              />
            )}
          />
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onChange={field.onChange}
                label="Activo"
                description="Solo los integrantes activos del periodo vigente aparecen en la página pública"
              />
            )}
          />
        </div>
      </form>
    </Modal>
  );
};

export default BoardMemberFormModal;
