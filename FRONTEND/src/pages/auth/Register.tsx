import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, Eye, EyeOff, BookOpen, Hash, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentCode: '',
    semester: '1',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        studentCode: formData.studentCode,
        semester: Number(formData.semester),
        password: formData.password,
      });
      toast.success('¡Registro exitoso! Bienvenido a la comunidad CEIS.');
      navigate(ROUTES.home);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Error al procesar el registro. Intenta de nuevo.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Registro de Estudiante</h2>
        <p className="text-xs text-slate-500 mt-1">
          Únete a la plataforma del Consejo Estudiantil de Ingeniería de Sistemas
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Nombre Completo */}
        <Input
          label="Nombre Completo"
          name="name"
          type="text"
          placeholder="Ej: Manuel Francisco Amell Gil"
          value={formData.name}
          onChange={handleChange}
          required
          leftIcon={<UserIcon className="w-4 h-4" />}
        />

        {/* Correo Electrónico Institucional */}
        <Input
          label="Correo Institucional"
          name="email"
          type="email"
          placeholder="nombre.apellido@unicartagena.edu.co"
          value={formData.email}
          onChange={handleChange}
          required
          leftIcon={<Mail className="w-4 h-4" />}
        />

        {/* Código Estudiantil y Semestre */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Código Estudiantil"
            name="studentCode"
            type="text"
            placeholder="0222010045"
            value={formData.studentCode}
            onChange={handleChange}
            required
            leftIcon={<Hash className="w-4 h-4" />}
          />

          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold text-slate-700">Semestre Actual</label>
            <div className="relative flex items-center">
              <div className="absolute left-3 flex items-center pointer-events-none text-slate-400">
                <BookOpen className="w-4 h-4" />
              </div>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full rounded-xl bg-slate-100/90 border border-transparent pl-9 pr-3 py-2.5 text-sm text-slate-800 transition-all duration-200 focus:bg-white focus:border-[#1c8793]/40 focus:ring-4 focus:ring-[#1c8793]/15 focus:outline-none cursor-pointer"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((sem) => (
                  <option key={sem} value={sem}>
                    Semestre {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Contraseña */}
        <Input
          label="Contraseña"
          name="password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Mínimo 6 caracteres"
          value={formData.password}
          onChange={handleChange}
          required
          autoComplete="new-password"
          leftIcon={<Lock className="w-4 h-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="focus:outline-none hover:text-slate-600 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
        />

        {/* Confirmar Contraseña */}
        <Input
          label="Confirmar Contraseña"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          placeholder="Repite tu contraseña"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          autoComplete="new-password"
          leftIcon={<Lock className="w-4 h-4" />}
        />

        {/* Botón de Enviar */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={loading}
          rightIcon={<UserPlus className="w-4 h-4" />}
          className="w-full mt-2"
        >
          Crear Cuenta
        </Button>

        {/* Login Link */}
        <div className="text-center pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            ¿Ya tienes una cuenta registrada?{' '}
            <Link
              to={ROUTES.login}
              className="font-semibold text-[#1c8793] hover:text-[#0f4c81] underline underline-offset-2 transition-colors"
            >
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Register;
