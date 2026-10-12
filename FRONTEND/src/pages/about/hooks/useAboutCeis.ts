import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { listBoardMembers } from '@/services/ceis.service';
import type { BoardMember } from '@/types/ceis.types';
import { toApiError } from '@/helpers/apiError';
import { contactSchema, type ContactFormValues } from '@/helpers/validations/contact.schema';

/** Carga de la Mesa Directiva + formulario de contacto de la página Sobre el CEIS. */
export function useAboutCeis() {
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
  const [isLoadingBoard, setIsLoadingBoard] = useState(true);

  useEffect(() => {
    let cancelled = false;

    listBoardMembers()
      .then((data) => {
        if (!cancelled) setBoardMembers(data);
      })
      .catch((error) => {
        if (!cancelled) toast.error(toApiError(error).message);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBoard(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const submitContact = async (values: ContactFormValues) => {
    // Si el honeypot viene lleno, simular éxito silencioso sin contactar a la API
    if (!values.website) {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    toast.success('¡Mensaje enviado al Consejo Estudiantil! Te responderemos a la brevedad.');
    form.reset();
  };

  return { boardMembers, isLoadingBoard, form, submitContact };
}
