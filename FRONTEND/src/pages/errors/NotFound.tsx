import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/routes/routes';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1c8793 0%, #0f4c81 50%, #003366 100%)',
      }}
    >
      <div className="w-full max-w-lg relative z-10 text-center">
        <Card glass className="border-white/50 shadow-2xl rounded-3xl p-8 sm:p-10">
          <div className="w-20 h-20 bg-rose-50 dark:bg-rose-500/10 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
            <FileQuestion className="w-10 h-10" />
          </div>

          <h1 className="text-6xl font-extrabold bg-gradient-to-r from-[#0f4c81] to-[#1c8793] bg-clip-text text-transparent mb-2">
            404
          </h1>
          <h2 className="text-xl font-bold text-fg mb-2">Página no encontrada</h2>
          <p className="text-sm text-fg-muted mb-8 max-w-sm mx-auto">
            La ruta o recurso que intentas consultar no existe, ha sido movido o no está disponible
            temporalmente.
          </p>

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

export default NotFound;
