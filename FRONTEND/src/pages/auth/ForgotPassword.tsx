import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { requestPasswordReset } from '@/services/authService';
import { ROUTES } from '@/routes/routes';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error('Por favor ingresa tu correo institucional');
      return;
    }

    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
      toast.success('Instrucciones enviadas con éxito');
    } catch {
      toast.error('Ocurrió un error al procesar la solicitud');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Recuperar Contraseña</h2>
        <p className="text-xs text-slate-500 mt-1">
          Te enviaremos un enlace a tu correo institucional para restablecer tu acceso
        </p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Correo Institucional"
            type="email"
            placeholder="ejemplo@unicartagena.edu.co"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={loading}
            rightIcon={<Send className="w-4 h-4" />}
            className="w-full mt-2"
          >
            Enviar Instrucciones
          </Button>
        </form>
      ) : (
        <div className="text-center py-4 space-y-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-emerald-900">¡Correo Enviado!</h3>
          <p className="text-xs text-emerald-700">
            Hemos enviado las instrucciones para restablecer tu contraseña a <strong>{email}</strong>.
            Por favor revisa tu bandeja de entrada.
          </p>
        </div>
      )}

      <div className="text-center pt-4 mt-4 border-t border-slate-100">
        <Link
          to={ROUTES.login}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1c8793] hover:text-[#0f4c81] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio de sesión</span>
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
