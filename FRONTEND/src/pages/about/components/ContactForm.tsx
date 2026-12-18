import { useWatch } from 'react-hook-form';
import FoldSend from '@/components/reactbits/FoldSend/FoldSend';
import { Card } from '@/components/ui/Card';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { ContactFormController } from '../hooks/useContactForm';

/** Formulario de contacto directo con la Junta Directiva. Al enviar, el avión de papel se pliega y despega. */
export const ContactForm: React.FC<{ contact: ContactFormController }> = ({ contact }) => {
  const {
    register,
    formState: { errors },
  } = contact.form;
  // El contador de caracteres necesita el valor: el campo está registrado sin controlar
  const message = useWatch({ control: contact.form.control, name: 'message' });

  return (
    <Card className="bg-slate-800/90 border-slate-700 p-6 sm:p-8 rounded-3xl shadow-xl text-fg">
      <h3 className="font-bold text-base text-white mb-4">Envía un Mensaje a la Junta Directiva</h3>
      {/* Enter también envía: pasa por el mismo botón, que valida antes de despegar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.currentTarget.querySelector<HTMLButtonElement>('.fold-send')?.click();
        }} className="space-y-3.5" noValidate aria-label="Mensaje a la Junta Directiva">
        <HoneypotField register={register} />
        <Input placeholder="Tu Nombre Completo" aria-label="Nombre completo" error={errors.name?.message} {...register('name')} />
        <Input
          type="email"
          placeholder="Tu Correo Institucional (@unicartagena.edu.co)"
          aria-label="Correo institucional"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          placeholder="Asunto (Ej: Duda sobre adiciones / Propuesta de taller)"
          aria-label="Asunto"
          error={errors.subject?.message}
          {...register('subject')}
        />
        <Textarea
          placeholder="Escribe tu mensaje o solicitud detallada..."
          aria-label="Mensaje"
          rows={3}
          maxLength={1000}
          showCount
          value={message}
          error={errors.message?.message}
          {...register('message')}
        />
        <div className="flex justify-center pt-1">
          <FoldSend
            beforeSend={contact.validate}
            onSend={contact.send}
            onSuccess={contact.reset}
            label="Enviar mensaje"
            successLabel="¡Enviado!"
            background="var(--color-ceis-accent-dark)"
            color="#ffffff"
            successColor="#6ee7b7"
            errorColor="#fca5a5"
            width={210}
            height={48}
            radius={12}
          />
        </div>
      </form>
    </Card>
  );
};
