import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Hash, Lock, Mail, User as UserIcon, UserPlus } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { ROUTES } from '@/routes/routes';
import { useRegister } from '../hooks/useRegister';
import { SEMESTER_OPTIONS } from '../helpers/auth';

export const Register: React.FC = () => {
  const { form, submit, showPassword, setShowPassword } = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-fg tracking-tight">Registro de Estudiante</h2>
        <p className="text-xs text-fg-muted mt-1">
          Únete a la plataforma del Consejo Estudiantil de Ingeniería de Sistemas
        </p>
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-3.5" noValidate>
        <HoneypotField register={register} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Nombres"
            type="text"
            placeholder="Ana María"
            autoComplete="given-name"
            leftIcon={<UserIcon className="w-4 h-4" />}
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Apellidos"
            type="text"
            placeholder="Rodríguez Pérez"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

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
