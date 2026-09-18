import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';

export const Forbidden: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1c8793 0%, #0f4c81 50%, #003366 100%)',
      }}
    >
      <div className="w-full max-w-lg relative z-10 text-center">
        <Card glass className="border-white/50 shadow-2xl rounded-3xl p-8 sm:p-10">
          <div className="w-20 h-20 bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
            <ShieldAlert className="w-10 h-10" />
          </div>

          <h1 className="text-6xl font-extrabold bg-gradient-to-r from-[#0f4c81] to-[#1c8793] bg-clip-text text-transparent mb-2">
            403
          </h1>
          <h2 className="text-xl font-bold text-fg mb-2">Acceso restringido</h2>
          <p className="text-sm text-fg-muted mb-2 max-w-sm mx-auto">
            Tu cuenta no tiene los permisos necesarios para consultar esta sección del panel.
          </p>
          {user && (
            <p className="text-xs text-fg-muted mb-8">
              Sesión activa como <strong>{user.name}</strong>
              {user.roles.length > 0 && <> · {user.roles.map((r) => r.name).join(', ')}</>}
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="outline"
              size="md"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto"
            >
              Volver Atrás
            </Button>
            <Link to={ROUTES.home} className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                leftIcon={<Home className="w-4 h-4" />}
                className="w-full"
              >
                Ir al Inicio
              </Button>
            </Link>
          </div>

          <p className="text-xs text-fg-muted mt-6">
            Si crees que deberías tener acceso, solicita el permiso a un administrador del CEIS.
          </p>
        </Card>

        <footer className="mt-6 text-center">
          <p className="text-xs text-white/80 font-medium drop-shadow-sm">
            © 2026 CEIS — Consejo Estudiantil de Ingeniería de Sistemas | Universidad de Cartagena
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Forbidden;
