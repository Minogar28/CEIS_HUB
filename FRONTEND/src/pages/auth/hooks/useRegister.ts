import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';
import { registerSchema, type RegisterFormValues } from '@/helpers/validations/auth.schema';
import { ApiError } from '@/helpers/apiError';

/** Formulario de registro de estudiante con honeypot anti-bots. */
export function useRegister() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      studentCode: '',
      semester: 1,
      password: '',
      confirmPassword: '',
      website: '',
    },
  });

  const submit = async (values: RegisterFormValues) => {
    // Si el honeypot viene lleno, simular éxito inmediato sin llamar a la API
    if (values.website) {
      toast.success('¡Registro exitoso! Bienvenido a la comunidad CEIS.');
      navigate(ROUTES.home, { replace: true });
      return;
    }

    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        studentCode: values.studentCode,
        semester: values.semester,
        password: values.password,
      });
      toast.success('¡Registro exitoso! Bienvenido a la comunidad CEIS.');
      navigate(ROUTES.home, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;

      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) {
            form.setError(field as keyof RegisterFormValues, { message });
          }
        });
      }

      toast.error(apiError?.message ?? 'Error al procesar el registro. Intenta de nuevo.');
    }
  };

  return { form, submit, showPassword, setShowPassword };
}
