import React, { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPicker } from '@/components/account/UserPicker';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { applyServerErrors } from '@/helpers/formErrors';
import type { RepresentativePayload } from '@/services/ceis.service';
import { MAX_REPRESENTATIVES_PER_SEMESTER, SEMESTERS, SHIFT_LABELS, type SemesterRepresentative } from '@/types/ceis.types';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import type { UserAccount } from '@/types/security.types';
import { accountToRepresentative, STUDENT_CODE } from '../helpers/ceis';
import type { RepresentativeDraft } from '../hooks/useRepresentatives';
import { ModalActions } from '@/components/ui/ModalActions';

const SHIFT_OPTIONS = Object.entries(SHIFT_LABELS).map(([value, label]) => ({ value, label }));

/** Con cuenta, el código es opcional: solo hace falta como contraseña inicial de una cuenta nueva. */
const buildSchema = (hasAccount: boolean) => z.object({
  semester: z.string(),
  shift: z.enum(['day', 'night']),
  name: z.string().trim().min(3, 'Escribe el nombre').max(120),
  email: z.string().trim().email('Escribe su correo: con él entra a su cuenta'),
  /** Contraseña inicial de la cuenta que se le crea (8 a 12 dígitos, como en el backend). */
  studentCode: z
    .string()
    .trim()
    .refine((code) => (hasAccount && code === '') || STUDENT_CODE.test(code), 'El código debe tener entre 8 y 12 dígitos'),
  photo: z.string(),
  isActive: z.boolean(),
});
type Values = z.infer<ReturnType<typeof buildSchema>>;

export interface RepresentativeFormModalProps {
  draft: RepresentativeDraft;
  /** Semestres que ya tienen todos sus representantes. */
  fullSemesters: number[];
  /** Correos de quienes ya son representantes en el periodo, en minúsculas. */
  takenEmails: string[];
  onClose: () => void;
  onSubmit: (payload: RepresentativePayload) => Promise<void>;
  onDelete?: (representative: SemesterRepresentative) => void;
}

export const RepresentativeFormModal: React.FC<RepresentativeFormModalProps> = ({ draft, fullSemesters, takenEmails, onClose, onSubmit, onDelete }) => {
  const rep = draft.representative;
  const [account, setAccount] = useState<UserAccount | null>(null);
  const hasAccount = Boolean(account || rep?.hasAccount);
  const form = useForm<Values>({
    resolver: zodResolver(buildSchema(hasAccount)),
    defaultValues: {
      semester: String(draft.semester),
      shift: rep?.shift ?? 'day',
      name: rep?.name ?? '',
      email: rep?.email ?? '',
      studentCode: rep?.studentCode ?? '',
      photo: rep?.photo ?? '',
      isActive: rep?.isActive ?? true,
    },
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const name = useWatch({ control, name: 'name' });
  const semesterOptions = SEMESTERS.map((semester) => {
    const isFull = fullSemesters.includes(semester) && semester !== rep?.semester;
    return { value: String(semester), label: `${semester}° semestre${isFull ? ' (completo)' : ''}`, disabled: isFull };
  });

  const pickAccount = (user: UserAccount | null) => {
    setAccount(user);
    const values = user ? accountToRepresentative(user, fullSemesters) : { name: '', email: '', studentCode: '', photo: '' };
    form.reset({ ...form.getValues(), ...values }, { keepDefaultValues: true });
  };

  const submit = async ({ studentCode, ...values }: Values) => {
    try {
      await onSubmit({ ...values, semester: Number(values.semester), ...(studentCode ? { studentCode } : {}) });
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el representante');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      title={rep ? `Editar representante: ${rep.name}` : 'Nuevo representante'}
      description={`Cada semestre admite hasta ${MAX_REPRESENTATIVES_PER_SEMESTER} representantes entre las dos jornadas.`}
      footer={
        <>
          {rep && onDelete && (
            <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
              <Button variant="ghost" size="sm" className="mr-auto hover:text-rose-600" onClick={() => onDelete(rep)} disabled={isSubmitting}>
                Quitar
              </Button>
            </Can>
          )}
          <ModalActions
            onCancel={onClose}
            onConfirm={handleSubmit(submit)}
            confirmLabel={rep ? 'Guardar cambios' : 'Agregar representante'}
            busy={isSubmitting}
          />
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        {!rep && (
          <Can do={PERMISSIONS.USERS_READ}>
            <UserPicker
              label="Usar una cuenta existente (opcional)"
              helperText="Elígela y se llenan sus datos, o escríbelos abajo si aún no tiene cuenta."
              value={account}
              onChange={pickAccount}
              unavailable={(user) => (takenEmails.includes(user.email.toLowerCase()) ? 'ya es representante' : undefined)}
              disabled={isSubmitting}
            />
          </Can>
        )}
        <Controller
          control={control}
          name="photo"
          render={({ field }) => (
            <ImageUploadField label="Foto" value={field.value} onChange={field.onChange} name={name} disabled={isSubmitting} />
          )}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Semestre" options={semesterOptions} error={errors.semester?.message} {...register('semester')} />
          <Select label="Jornada" options={SHIFT_OPTIONS} error={errors.shift?.message} {...register('shift')} />
        </div>
        <Input label="Nombre completo" error={errors.name?.message} {...register('name')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Correo institucional" type="email" readOnly={Boolean(account)} error={errors.email?.message} {...register('email')} />
          <Input
            label={hasAccount ? 'Código estudiantil (opcional)' : 'Código estudiantil'}
            inputMode="numeric"
            helperText={hasAccount ? 'Su contraseña no cambia.' : 'Es su contraseña inicial.'}
            error={errors.studentCode?.message}
            {...register('studentCode')}
          />
        </div>
        <p className="text-sm text-fg-muted">
          {hasAccount
            ? 'Su cuenta conserva la contraseña y los roles que tenía, y suma el rol Miembro CEIS.'
            : 'Se le crea una cuenta con el rol Miembro CEIS. Si ya tenía una con ese correo, solo se le suma el rol.'}
        </p>
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch checked={field.value} onChange={field.onChange} label="Activo" description="Solo los activos aparecen en la página pública." />
          )}
        />
      </form>
    </Modal>
  );
};

export default RepresentativeFormModal;
