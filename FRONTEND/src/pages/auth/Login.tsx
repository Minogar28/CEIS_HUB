import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      toast.success('¡Bienvenido al portal CEIS HUB!');
      navigate(ROUTES.home);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Credenciales incorrectas o error de conexión';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Iniciar Sesión</h2>
        <p className="text-xs text-slate-500 mt-1">
          Ingresa tus credenciales institucionales para acceder
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <Input
          label="Correo Electrónico / Usuario"
          type="email"
          placeholder="ejemplo@unicartagena.edu.co"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          leftIcon={<Mail className="w-4 h-4" />}
        />

        {/* Contraseña */}
        <div>
          <Input
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="focus:outline-none hover:text-slate-600 transition-colors cursor-pointer"
                title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />
          <div className="flex justify-end mt-1.5">
            <Link
              to={ROUTES.forgotPassword}
              className="text-xs text-[#1c8793] hover:text-[#0f4c81] font-medium transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        {/* Botón de Enviar */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={loading}
          rightIcon={<LogIn className="w-4 h-4" />}
          className="w-full mt-2"
        >
          Iniciar Sesión
        </Button>

        {/* Registro Link */}
        <div className="text-center pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            ¿Aún no tienes cuenta?{' '}
            <Link
              to={ROUTES.register}
              className="font-semibold text-[#1c8793] hover:text-[#0f4c81] underline underline-offset-2 transition-colors"
            >
              Regístrate aquí
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Login;
