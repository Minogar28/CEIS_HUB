import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, Eye, EyeOff, Hash, Lock, Mail, User as UserIcon, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';
import { registerSchema, type RegisterFormValues } from '@/lib/validations/auth.schema';
import { ApiError } from '@/lib/apiError';

const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      studentCode: '',
      semester: 1,
      password: '',
      confirmPassword: '',
      website: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    // Si el honeypot viene lleno, simular éxito inmediato sin llamar a la API
    if (values.website) {
      toast.success('¡Registro exitoso! Bienvenido a la comunidad CEIS.');
      navigate(ROUTES.home, { replace: true });
      return;
    }

    try {
      await registerUser({
        name: values.name,
        email: values.email,
        studentCode: values.studentCode,
        semester: values.semester,
        password: values.password,
      });
      toast.success('¡Registro exitoso! Bienvenido a la comunidad CEIS.');
      navigate(ROUTES.home, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;

      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) {
            setError(field as keyof RegisterFormValues, { message });
          }
        });
      }

      toast.error(apiError?.message ?? 'Error al procesar el registro. Intenta de nuevo.');
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-fg tracking-tight">Registro de Estudiante</h2>
        <p className="text-xs text-fg-muted mt-1">
          Únete a la plataforma del Consejo Estudiantil de Ingeniería de Sistemas
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
        <HoneypotField register={register} />

        <Input
          label="Nombre Completo"
          type="text"
          placeholder="Nombres y apellidos"
          autoComplete="name"
          leftIcon={<UserIcon className="w-4 h-4" />}
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Correo Institucional"
          type="email"
          placeholder="ejemplo@unicartagena.edu.co"
          autoComplete="email"
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Código Estudiantil"
            type="text"
            inputMode="numeric"
            placeholder="0222010045"
            leftIcon={<Hash className="w-4 h-4" />}
            error={errors.studentCode?.message}
            {...register('studentCode')}
          />

          <Select
            label="Semestre Actual"
            options={SEMESTER_OPTIONS}
            error={errors.semester?.message}
            {...register('semester')}
          />
        </div>

        <Input
          label="Contraseña"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••••••"
          autoComplete="new-password"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          helperText="Mínimo 8 caracteres, con mayúscula, minúscula y número"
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

        <Input
          label="Confirmar Contraseña"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••••••"
          autoComplete="new-password"
          leftIcon={<BookOpen className="w-4 h-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          rightIcon={<UserPlus className="w-4 h-4" />}
          className="w-full mt-2"
        >
          Crear mi cuenta
        </Button>

        <div className="text-center pt-3 border-t border-border">
          <p className="text-xs text-fg-muted">
            ¿Ya tienes cuenta?{' '}
            <Link
              to={ROUTES.login}
              className="font-semibold text-ceis-primary hover:text-ceis-dark underline underline-offset-2 transition-colors"
            >
              Inicia sesión
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Register;
