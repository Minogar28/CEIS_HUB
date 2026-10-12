import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';
import { loginSchema, type LoginFormValues } from '@/helpers/validations/auth.schema';
import { ApiError } from '@/helpers/apiError';

/** Formulario de login: credenciales, errores del backend y redirección. */
export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = async (values: LoginFormValues) => {
    try {
      await login(values);
      toast.success('¡Bienvenido al portal CEIS HUB!');
      // Vuelve al destino que exigió autenticación, si lo hubo
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? ROUTES.home, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;

      // Errores por campo devueltos por el backend
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field === 'email' || field === 'password') {
            form.setError(field, { message });
          }
        });
      }

      toast.error(apiError?.message ?? 'Credenciales incorrectas o error de conexión');
    }
  };

  return { form, submit, showPassword, setShowPassword };
}
