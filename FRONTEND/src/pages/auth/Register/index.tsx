import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Hash, Lock, Mail, User as UserIcon } from 'lucide-react';
import Stepper, { Step } from '@/components/reactbits/Stepper/Stepper';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { BRAND } from '@/config/brand';
import { useTheme } from '@/hooks/useTheme';
import { ROUTES } from '@/routes/routes';
import { useRegister } from '../hooks/useRegister';
import { SEMESTER_OPTIONS } from '../helpers/auth';

export const Register: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const { form, step, goTo, advance, showPassword, setShowPassword } = useRegister();
  const {
    register,
    formState: { errors, isSubmitting },
  } = form;

  return (
    <div>
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold text-fg tracking-tight">Registro de Estudiante</h1>
        <p className="text-sm text-fg-muted mt-1">Únete a la plataforma del Consejo Estudiantil de Ingeniería de Sistemas</p>
      </div>

      <form onSubmit={advance} noValidate>
        {/* Fuera de los pasos: debe existir en el DOM durante todo el registro */}
        <HoneypotField register={register} />

        <Stepper
          step={step}
          onStepChange={goTo}
          linear
          frame={false}
          radius={20}
          width="100%"
          theme={resolvedTheme}
          accentColor={resolvedTheme === 'dark' ? BRAND.secondary : BRAND.primaryStrong}
          completeButtonText={isSubmitting ? 'Creando…' : 'Crear mi cuenta'}
          backButtonProps={{ disabled: isSubmitting }}
          nextButtonProps={{
            type: 'submit',
            disabled: isSubmitting,
            // El avance lo decide el formulario (advance), no el componente
            onClick: (event) => {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            },
          }}
        >
          <Step title="Datos">
            <div className="space-y-3.5">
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
                leftIcon={<UserIcon className="w-4 h-4" />}
                error={errors.lastName?.message}
                {...register('lastName')}
              />
            </div>
          </Step>

          <Step title="Universidad">
            <div className="space-y-3.5">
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
                <Select label="Semestre Actual" options={SEMESTER_OPTIONS} error={errors.semester?.message} {...register('semester')} />
              </div>
            </div>
          </Step>

          <Step title="Clave">
            <div className="space-y-3.5">
              <Input
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                helperText="Mínimo 8 caracteres, con mayúscula, minúscula y número"
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="rounded-md hover:text-fg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-ceis-primary"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register('password')}
              />
              <Input
                label="Confirmar Contraseña"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>
          </Step>
        </Stepper>
      </form>

      <p className="mt-5 border-t border-border pt-4 text-center text-sm text-fg-muted">
        ¿Ya tienes cuenta?{' '}
        <Link to={ROUTES.login} className="font-semibold text-ceis-primary hover:text-ceis-dark underline underline-offset-2 transition-colors">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
};

export default Register;
