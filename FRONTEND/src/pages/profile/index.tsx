import React from 'react';
import { Controller } from 'react-hook-form';
import { Download } from 'lucide-react';
import ProfileCard from '@/components/reactbits/ProfileCard/ProfileCard';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { BRAND, LOGO_MARK_URL, LOGO_URL } from '@/config/brand';
import { initials, mediaUrl } from '@/helpers/media';
import { formatDate } from '@/helpers/utils';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import type { User } from '@/types/auth.types';
import { CredentialCard } from './components/CredentialCard';
import { roleNames } from './helpers/profile';
import { useProfile } from './hooks/useProfile';

const SEMESTERS = [
  { value: '', label: 'No aplica' },
  ...Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}° semestre` })),
];

/** ProfileCard necesita una imagen: sin foto se usan las iniciales. */
const initialsImage = (name: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400"><text x="160" y="205" font-family="Inter, system-ui, sans-serif" font-size="120" font-weight="600" fill="#ffffff" text-anchor="middle">${initials(name)
      .replace(/[<>&]/g, '')}</text></svg>`
  )}`;

const ProfileView: React.FC<{ user: User }> = ({ user }) => {
  const p = useProfile(user);
  const { resolvedTheme } = useTheme();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = p.form;

  const facts = [
    ['Correo', user.email],
    ['Código estudiantil', user.studentCode ?? 'Sin registrar'],
    ['Rol', roleNames(user)],
    ['Cuenta creada', user.createdAt ? formatDate(user.createdAt) : 'Sin fecha'],
  ];

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-12">
      <div className="mx-auto w-full max-w-[320px] space-y-4 lg:sticky lg:top-24">
        {p.credential ? (
          <>
            <CredentialCard credential={p.credential} />
            <Button className="w-full" leftIcon={<Download className="h-4 w-4" />} onClick={p.download} isLoading={p.isDownloading}>
              Descargar credencial
            </Button>
            <p className="text-center text-sm text-fg-muted">Imagen PNG lista para imprimir o compartir.</p>
          </>
        ) : (
          <ProfileCard
            theme={resolvedTheme}
            backdropColor={BRAND.dark}
            iconUrl={LOGO_MARK_URL}
            avatarUrl={mediaUrl(user.avatarUrl) ?? initialsImage(user.name)}
            miniAvatarUrl={LOGO_URL}
            name={user.name}
            title={roleNames(user)}
            handle={user.username}
            status={user.semester ? `${user.semester}° semestre` : 'Cuenta activa'}
            contactText=""
          />
        )}
      </div>

      <div className="space-y-6">
        <Card className="space-y-6 p-6 sm:p-6">
          <ImageUploadField
            label="Foto de perfil"
            value={user.avatarUrl ?? ''}
            name={user.name}
            uploader={p.changePhoto}
            onChange={(url) => {
              if (!url) void p.clearPhoto();
            }}
            hint="Cuadrada y de frente se ve mejor. PNG, JPG o WebP, máximo 5 MB."
          />

          <form className="space-y-4" onSubmit={handleSubmit(p.submit)} noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Nombres" autoComplete="given-name" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Apellidos" autoComplete="family-name" error={errors.lastName?.message} {...register('lastName')} />
              <Input label="Teléfono" type="tel" autoComplete="tel" placeholder="Opcional" error={errors.phone?.message} {...register('phone')} />
              <Controller
                control={control}
                name="semester"
                render={({ field }) => <Select label="Semestre" options={SEMESTERS} error={errors.semester?.message} {...field} />}
              />
            </div>
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              Guardar cambios
            </Button>
          </form>
        </Card>

        <Card className="p-6 sm:p-6">
          <h2 className="text-base font-semibold text-fg">Datos de la cuenta</h2>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-fg-muted">{label}</dt>
                <dd className="mt-0.5 break-words font-medium text-fg">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm text-fg-muted">Para corregir tu correo, código o rol, escribe a un administrador del CEIS.</p>
        </Card>
      </div>
    </div>
  );
};

/** Mi perfil: credencial para administradores y miembros del CEIS; tarjeta de perfil para los demás. */
export const Profile: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="mx-auto mb-8 max-w-5xl text-3xl font-bold tracking-[-0.025em] text-fg">Mi perfil</h1>
      <ProfileView user={user} />
    </div>
  );
};

export default Profile;
