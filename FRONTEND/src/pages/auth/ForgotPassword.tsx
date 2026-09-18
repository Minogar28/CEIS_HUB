import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { requestPasswordReset } from '@/services/authService';
import { ROUTES } from '@/routes/routes';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/lib/validations/auth.schema';
import { ApiError } from '@/lib/apiError';

export const ForgotPassword: React.FC = () => {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      await requestPasswordReset(values.email);
      setSubmittedEmail(values.email);
      toast.success('Instrucciones enviadas con éxito');
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      toast.error(apiError?.message ?? 'Ocurrió un error al procesar la solicitud');
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-fg tracking-tight">Recuperar Contraseña</h2>
        <p className="text-xs text-fg-muted mt-1">
          Te enviaremos un enlace a tu correo institucional para restablecer tu acceso
        </p>
      </div>

      {!submittedEmail ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Correo Institucional"
            type="email"
            placeholder="ejemplo@unicartagena.edu.co"
            autoComplete="email"
            leftIcon={<Mail className="w-4 h-4" />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            rightIcon={<Send className="w-4 h-4" />}
            className="w-full mt-2"
          >
            Enviar Instrucciones
          </Button>
        </form>
      ) : (
        <div className="text-center py-4 space-y-3 bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 rounded-2xl p-4">
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
            ¡Correo Enviado!
          </h3>
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            Si <strong>{submittedEmail}</strong> corresponde a una cuenta registrada, recibirás las
            instrucciones para restablecer tu contraseña. Revisa también la carpeta de spam.
          </p>
        </div>
      )}

      <div className="text-center pt-4 mt-4 border-t border-border">
        <Link
          to={ROUTES.login}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ceis-primary hover:text-ceis-dark transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio de sesión</span>
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
