import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { resetPassword } from '@/services/auth.service';
import { ROUTES } from '@/routes/routes';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/helpers/validations/auth.schema';
import { ApiError } from '@/helpers/apiError';

/** Restablecimiento de contraseña a partir del token del correo de recuperación. */
export function useResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  // El correo de recuperación apunta a /restablecer-clave?token=...
  const token = searchParams.get('token') ?? '';

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const submit = async (values: ResetPasswordFormValues) => {
    try {
      const result = await resetPassword({ token, password: values.password });
      toast.success(result.message);
      navigate(ROUTES.login, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      toast.error(apiError?.message ?? 'No fue posible restablecer la contraseña.');
    }
  };

  return { form, submit, token, showPassword, setShowPassword };
}
