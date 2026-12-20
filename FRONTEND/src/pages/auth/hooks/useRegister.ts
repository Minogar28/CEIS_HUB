import { useState, type CSSProperties, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';
import { registerSchema, type RegisterFormValues } from '@/helpers/validations/auth.schema';
import { ApiError } from '@/helpers/apiError';

/** Campos de cada paso, en el orden en que se piden. */
export const REGISTER_STEPS: (keyof RegisterFormValues)[][] = [
  ['firstName', 'lastName'],
  ['email', 'studentCode', 'semester'],
  ['password', 'confirmPassword'],
];

/** Aviso largo: la línea de tiempo del aviso (--toast-duration) dura lo mismo. */
const LONG_TOAST = { duration: 10000, style: { '--toast-duration': '10000ms' } as CSSProperties };

const REGISTERED_MESSAGE = 'Te enviamos un enlace a tu correo institucional. Ábrelo para activar tu cuenta.';

/** Registro de estudiante en tres pasos, con honeypot anti-bots. */
export function useRegister() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);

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
      toast.success(REGISTERED_MESSAGE, LONG_TOAST);
      navigate(ROUTES.login, { replace: true });
      return;
    }

    try {
      const result = await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        studentCode: values.studentCode,
        semester: values.semester,
        password: values.password,
      });
      // La cuenta no se puede usar hasta abrir el enlace del correo
      toast.success(result.message || REGISTERED_MESSAGE, LONG_TOAST);
      navigate(ROUTES.login, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;

      if (apiError?.fields) {
        const fields = apiError.fields;
        Object.entries(fields).forEach(([field, message]) => {
          if (field in values) {
            form.setError(field as keyof RegisterFormValues, { message });
          }
        });
        // El campo rechazado puede estar en un paso que ya no se ve
        const failed = REGISTER_STEPS.findIndex((names) => names.some((name) => name in fields));
        if (failed >= 0) setStep(failed + 1);
      }

      toast.error(apiError?.message ?? 'Error al procesar el registro. Intenta de nuevo.');
    }
  };

  /** Va a un paso; hacia delante solo si lo ya escrito es válido. */
  const goTo = async (target: number) => {
    if (target <= step) {
      setStep(target);
      return;
    }
    for (let current = step; current < target; current++) {
      if (!(await form.trigger(REGISTER_STEPS[current - 1], { shouldFocus: true }))) {
        setStep(current);
        return;
      }
    }
    setStep(target);
  };

  /** Enter y el botón principal hacen lo mismo: avanzar o, en el último paso, crear la cuenta. */
  const advance = (event: FormEvent) => {
    if (step === REGISTER_STEPS.length) return form.handleSubmit(submit)(event);
    event.preventDefault();
    return goTo(step + 1);
  };

  return { form, step, goTo, advance, showPassword, setShowPassword };
}
