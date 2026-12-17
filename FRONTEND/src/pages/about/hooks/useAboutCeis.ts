import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getCurrentBoard } from '@/services/ceis.service';
import { sendContactMessage } from '@/services/contact.service';
import { ApiError } from '@/helpers/apiError';
import { contactSchema, type ContactFormValues } from '@/helpers/validations/contact.schema';

const SUCCESS_MESSAGE = '¡Mensaje enviado al Consejo Estudiantil! Te responderemos a la brevedad.';

/** Carga de la Mesa Directiva + formulario de contacto de la página Sobre el CEIS. */
export function useAboutCeis() {
  const { data, isLoading: isLoadingBoard, error } = useAsyncResource(getCurrentBoard, []);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  const submitContact = async (values: ContactFormValues) => {
    // Honeypot lleno: éxito aparente sin contactar a la API
    if (values.website) {
      toast.success(SUCCESS_MESSAGE);
      form.reset();
      return;
    }
    try {
      const { message } = await sendContactMessage({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
      });
      toast.success(message || SUCCESS_MESSAGE);
      form.reset();
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null;
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, msg]) => {
          if (field in values) form.setError(field as keyof ContactFormValues, { message: msg });
        });
      }
      toast.error(apiError?.message ?? 'No se pudo enviar el mensaje. Intenta de nuevo.');
    }
  };

  return {
    period: data?.period ?? null,
    boardMembers: data?.members ?? [],
    representatives: data?.representatives ?? [],
    isLoadingBoard,
    form,
    submitContact,
  };
}
