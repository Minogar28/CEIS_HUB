import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/routes';
import { USE_MOCKS } from '@/services/mockGate';
import { useLogin } from '../hooks/useLogin';

export const Login: React.FC = () => {
  const { form, submit, showPassword, setShowPassword } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-fg tracking-tight">Iniciar Sesión</h2>
        <p className="text-xs text-fg-muted mt-1">
          Ingresa tus credenciales institucionales para acceder
        </p>
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <Input
          label="Correo Electrónico / Usuario"
          type="email"
          placeholder="ejemplo@unicartagena.edu.co"
          autoComplete="email"
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <Input
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••••••"
            autoComplete="current-password"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="focus:outline-none hover:text-fg transition-colors cursor-pointer"
                title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            {...register('password')}
          />
          <div className="flex justify-end mt-1.5">
            <Link
              to={ROUTES.forgotPassword}
              className="text-xs text-ceis-primary hover:text-ceis-dark font-medium transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          rightIcon={<LogIn className="w-4 h-4" />}
          className="w-full mt-2"
        >
          Iniciar Sesión
        </Button>

        {USE_MOCKS && (
          <div className="text-[11px] text-fg-muted bg-surface-3 rounded-xl p-3 leading-relaxed">
            <strong className="text-fg">Modo demostración</strong> — sin backend conectado. Prueba
            con <code className="font-mono">superadmin@unicartagena.edu.co</code>,{' '}
            <code className="font-mono">admin@</code>, <code className="font-mono">editor@</code> o{' '}
            <code className="font-mono">estudiante@</code> y cualquier contraseña de 6+ caracteres.
          </div>
        )}

        <div className="text-center pt-3 border-t border-border">
          <p className="text-xs text-fg-muted">
            ¿Aún no tienes cuenta?{' '}
            <Link
              to={ROUTES.register}
              className="font-semibold text-ceis-primary hover:text-ceis-dark underline underline-offset-2 transition-colors"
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
