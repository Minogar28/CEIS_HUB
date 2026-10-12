import { Send } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { ContactFormValues } from '@/helpers/validations/contact.schema';

interface ContactFormProps {
  form: UseFormReturn<ContactFormValues>;
  onSubmit: (values: ContactFormValues) => void;
}

/** Formulario de contacto directo con la Mesa Directiva. */
export const ContactForm: React.FC<ContactFormProps> = ({ form, onSubmit }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <Card className="bg-slate-800/90 border-slate-700 p-6 sm:p-8 rounded-3xl shadow-xl text-fg">
      <h3 className="font-bold text-base text-white mb-4">Envía un Mensaje a la Mesa Directiva</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
        <HoneypotField register={register} />
        <Input placeholder="Tu Nombre Completo" error={errors.name?.message} {...register('name')} />
        <Input
          type="email"
          placeholder="Tu Correo Institucional (@unicartagena.edu.co)"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          placeholder="Asunto (Ej: Duda sobre adiciones / Propuesta de taller)"
          error={errors.subject?.message}
          {...register('subject')}
        />
        <Textarea
          placeholder="Escribe tu mensaje o solicitud detallada..."
          rows={3}
          maxLength={1000}
          showCount
          error={errors.message?.message}
          {...register('message')}
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          className="w-full font-bold"
          rightIcon={<Send className="w-4 h-4" />}
        >
          Enviar Mensaje
        </Button>
      </form>
    </Card>
  );
};
