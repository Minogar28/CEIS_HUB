import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { requestPasswordReset } from '@/services/auth.service';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/helpers/validations/auth.schema';
import { ApiError } from '@/helpers/apiError';

/** Solicitud de enlace de recuperación de contraseña. */
export function useForgotPassword() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const submit = async (values: ForgotPasswordFormValues) => {
    try {
      await requestPasswordReset(values.email);
      setSubmittedEmail(values.email);
      toast.success('Instrucciones enviadas con éxito');
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      toast.error(apiError?.message ?? 'Ocurrió un error al procesar la solicitud');
    }
  };

  return { form, submit, submittedEmail };
}
