import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldX } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { resetPassword } from '@/services/authService';
import { ROUTES } from '@/routes/routes';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/lib/validations/auth.schema';
import { ApiError } from '@/lib/apiError';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  // El correo de recuperación apunta a /restablecer-clave?token=...
  const token = searchParams.get('token') ?? '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      const result = await resetPassword({ token, password: values.password });
      toast.success(result.message);
      navigate(ROUTES.login, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      toast.error(apiError?.message ?? 'No fue posible restablecer la contraseña.');
    }
  };

  if (!token) {
    return (
      <div className="text-center">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
          <ShieldX className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-fg tracking-tight">Enlace no válido</h2>
        <p className="text-xs text-fg-muted mt-2 mb-6">
          El enlace de restablecimiento está incompleto o expiró. Solicita uno nuevo desde la
          pantalla de recuperación.
        </p>
        <Link to={ROUTES.forgotPassword}>
          <Button variant="primary" size="md" className="w-full">
            Solicitar un enlace nuevo
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-fg tracking-tight">Nueva Contraseña</h2>
        <p className="text-xs text-fg-muted mt-1">
          Define una contraseña nueva para tu cuenta institucional
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Nueva Contraseña"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••••••"
          autoComplete="new-password"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          helperText="Mínimo 8 caracteres, con mayúscula, minúscula y número"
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

        <Input
          label="Confirmar Contraseña"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••••••"
          autoComplete="new-password"
          leftIcon={<KeyRound className="w-4 h-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          className="w-full mt-2"
        >
          Restablecer contraseña
        </Button>
      </form>

      <div className="text-center pt-4 mt-4 border-t border-border">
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

export default ResetPassword;
