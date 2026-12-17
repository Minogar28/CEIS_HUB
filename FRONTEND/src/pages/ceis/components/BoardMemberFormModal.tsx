import React, { useState } from 'react';
import { toast } from 'sonner';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { Switch } from '@/components/ui/Switch';
import { ApiError } from '@/helpers/apiError';
import type { BoardMember } from '@/types/ceis.types';

export interface BoardMemberFormValues {
  name: string;
  role: string;
  semester: number;
  email: string;
  bio: string;
  /** Foto de perfil (`/api/files/:id` o URL). Vacío = sin foto. */
  avatar: string;
  githubUrl: string;
  linkedinUrl: string;
  isExecutive: boolean;
  /** Inactivo = se conserva en el periodo pero no aparece en la página pública. */
  isActive: boolean;
}

export interface BoardMemberFormModalProps {
  /** null = creación. */
  member: BoardMember | null;
  onClose: () => void;
  onSubmit: (values: BoardMemberFormValues) => Promise<void>;
}

const EMPTY: BoardMemberFormValues = {
  name: '',
  role: '',
  semester: 1,
  email: '',
  bio: '',
  avatar: '',
  githubUrl: '',
  linkedinUrl: '',
  isExecutive: false,
  isActive: true,
};

/**
 * El componente se monta al abrirse (la página lo renderiza condicionalmente),
 * por lo que el estado inicial se toma del integrante sin necesidad de un efecto.
 */
export const BoardMemberFormModal: React.FC<BoardMemberFormModalProps> = ({
  member,
  onClose,
  onSubmit,
}) => {
  const [values, setValues] = useState<BoardMemberFormValues>(() =>
    member
      ? {
          name: member.name,
          role: member.role,
          semester: member.semester,
          email: member.email,
          bio: member.bio,
          avatar: member.avatar ?? '',
          githubUrl: member.githubUrl ?? '',
          linkedinUrl: member.linkedinUrl ?? '',
          isExecutive: member.isExecutive ?? false,
          isActive: member.isActive ?? true,
        }
      : EMPTY
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (values.name.trim().length < 3) nextErrors.name = 'El nombre debe tener al menos 3 caracteres';
    if (values.role.trim().length < 3) nextErrors.role = 'Indica el cargo dentro del CEIS';
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Ingresa un correo válido';
    if (values.semester < 1 || values.semester > 12) {
      nextErrors.semester = 'El semestre debe estar entre 1 y 12';
    }
    if (values.bio.trim().length < 10) nextErrors.bio = 'Escribe una breve biografía (mín. 10 caracteres)';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...values,
        name: values.name.trim(),
        role: values.role.trim(),
        email: values.email.trim(),
        bio: values.bio.trim(),
        githubUrl: values.githubUrl.trim(),
        linkedinUrl: values.linkedinUrl.trim(),
      });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) setErrors(apiError.fields);
      toast.error(apiError?.message ?? 'No se pudo guardar el integrante');
    } finally {
      setIsSubmitting(false);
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
          <Button variant="primary" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            {member ? 'Guardar cambios' : 'Añadir integrante'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <ImageUploadField
          label="Foto de perfil"
          value={values.avatar}
          onChange={(avatar) => setValues((prev) => ({ ...prev, avatar }))}
          name={values.name}
          error={errors.avatar}
          hint="Cuadrada y de frente se ve mejor. PNG, JPG o WebP, máximo 5 MB."
          disabled={isSubmitting}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nombre completo"
            placeholder="Nombre y apellidos"
            value={values.name}
            error={errors.name}
            onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="Cargo en el CEIS"
            placeholder="Presidente / Vicepresidenta / Delegado..."
            value={values.role}
            error={errors.role}
            onChange={(e) => setValues((prev) => ({ ...prev, role: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            type="email"
            label="Correo institucional"
            placeholder="nombre@unicartagena.edu.co"
            value={values.email}
            error={errors.email}
            onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
          />
          <Input
            type="number"
            min={1}
            max={12}
            label="Semestre"
            value={values.semester}
            error={errors.semester}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, semester: Number(e.target.value) || 1 }))
            }
          />
        </div>

        <Textarea
          label="Biografía breve"
          placeholder="Describe su rol y enfoque dentro del consejo estudiantil"
          rows={3}
          maxLength={280}
          showCount
          value={values.bio}
          error={errors.bio}
          onChange={(e) => setValues((prev) => ({ ...prev, bio: e.target.value }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="GitHub (opcional)"
            placeholder="https://github.com/usuario"
            value={values.githubUrl}
            error={errors.githubUrl}
            onChange={(e) => setValues((prev) => ({ ...prev, githubUrl: e.target.value }))}
          />
          <Input
            label="LinkedIn (opcional)"
            placeholder="https://linkedin.com/in/usuario"
            value={values.linkedinUrl}
            error={errors.linkedinUrl}
            onChange={(e) => setValues((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
          />
        </div>

        <div className="space-y-3 rounded-xl bg-surface-3 p-3">
          <Switch
            checked={values.isExecutive}
            onChange={(checked) => setValues((prev) => ({ ...prev, isExecutive: checked }))}
            label="Miembro ejecutivo"
            description="Se resalta como parte del núcleo directivo (Presidencia, Vicepresidencia, Secretaría)"
          />
          <Switch
            checked={values.isActive}
            onChange={(checked) => setValues((prev) => ({ ...prev, isActive: checked }))}
            label="Activo"
            description="Solo los integrantes activos del periodo vigente aparecen en la página pública"
          />
        </div>
      </div>
    </Modal>
  );
};

export default BoardMemberFormModal;
