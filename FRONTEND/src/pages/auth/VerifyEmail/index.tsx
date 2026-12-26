import { buttonClasses } from '@/components/ui/buttonStyles';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, MailCheck, ShieldX } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/routes';
import { useVerifyEmail } from '../hooks/useVerifyEmail';

/** Destino del enlace que llega al registrarse: activa la cuenta y abre la sesión. */
export const VerifyEmail: React.FC = () => {
  const { form, submit, token, showPassword, setShowPassword } = useVerifyEmail();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  if (!token) {
    return (
      <div className="text-center">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
          <ShieldX className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-fg tracking-tight">Enlace no válido</h2>
        <p className="text-sm text-fg-muted mt-2 mb-6">
          El enlace de confirmación está incompleto o expiró. Inicia sesión con tu correo y contraseña y te enviaremos uno
          nuevo.
        </p>
        <Link to={ROUTES.login} className={buttonClasses({ className: 'w-full' })}>
          Ir al inicio de sesión
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center mb-4">
          <MailCheck className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-fg tracking-tight">Confirma tu correo</h2>
        <p className="text-sm text-fg-muted mt-1">
          Escribe la contraseña que elegiste al registrarte para activar tu cuenta
        </p>
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <Input
          label="Contraseña"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••••••"
          autoComplete="current-password"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="focus:outline-none hover:text-fg transition-colors cursor-pointer"
              title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...register('password')}
        />

        <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="w-full mt-2">
          Activar mi cuenta
        </Button>
      </form>

      <div className="text-center pt-4 mt-4 border-t border-border space-y-2">
        <p className="text-sm text-fg-muted">
          ¿No recuerdas la contraseña?{' '}
          <Link to={ROUTES.forgotPassword} className="font-semibold text-ceis-primary hover:text-ceis-dark transition-colors">
            Restablécela
          </Link>{' '}
          (también confirma tu correo).
        </p>
        <Link
          to={ROUTES.login}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ceis-primary hover:text-ceis-dark transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio de sesión</span>
        </Link>
      </div>
    </div>
  );
};

export default VerifyEmail;
