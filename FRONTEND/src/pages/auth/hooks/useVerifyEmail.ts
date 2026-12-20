import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { verifyEmail } from '@/services/auth.service';
import { ROUTES } from '@/routes/routes';
import { verifyEmailSchema, type VerifyEmailFormValues } from '@/helpers/validations/auth.schema';
import { applyServerErrors } from '@/helpers/formErrors';

/**
 * Confirmación del correo del registro a partir del enlace /verificar-correo?token=...
 * Se pide la contraseña elegida al registrarse: el enlace solo no basta para activar la cuenta.
 */
export function useVerifyEmail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { updateUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const token = searchParams.get('token') ?? '';

  const form = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { password: '' },
  });

  const submit = async ({ password }: VerifyEmailFormValues) => {
    try {
      updateUser(await verifyEmail({ token, password }));
      toast.success('¡Correo confirmado! Bienvenido a la comunidad CEIS.');
      navigate(ROUTES.home, { replace: true });
    } catch (error) {
      applyServerErrors(form, error, 'No fue posible confirmar el correo.');
    }
  };

  return { form, submit, token, showPassword, setShowPassword };
}
