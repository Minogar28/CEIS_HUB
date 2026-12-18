import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { sendContactMessage } from '@/services/contact.service';
import { ApiError } from '@/helpers/apiError';
import { contactSchema, type ContactFormValues } from '@/helpers/validations/contact.schema';

const SUCCESS_MESSAGE = '¡Mensaje enviado al Consejo Estudiantil! Te responderemos a la brevedad.';

/**
 * Formulario de contacto con la Junta Directiva. Lo comparten "Sobre el CEIS" y el inicio.
 * Pensado para el botón FoldSend: `validate` decide si despega y `send` lanza si falla,
 * para que el botón muestre "Reintentar".
 */
export function useContactForm() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  const validate = () => form.trigger();

  const send = async () => {
    const values = form.getValues();
    // Honeypot lleno: éxito aparente sin contactar a la API
    if (values.website) return;
    try {
      const { message } = await sendContactMessage({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
      });
      toast.success(message || SUCCESS_MESSAGE);
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null;
      Object.entries(apiError?.fields ?? {}).forEach(([field, msg]) => {
        if (field in values) form.setError(field as keyof ContactFormValues, { message: msg });
      });
      toast.error(apiError?.message ?? 'No se pudo enviar el mensaje. Intenta de nuevo.');
      throw err;
    }
  };

  /** Tras el vuelo del avión: el formulario queda limpio para otro mensaje. */
  const reset = () => form.reset();

  return { form, validate, send, reset };
}

export type ContactFormController = ReturnType<typeof useContactForm>;
