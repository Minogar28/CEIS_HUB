import React, { useState } from 'react';
import { Database, Monitor, Palette, Plug } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useTheme } from '@/hooks/useTheme';
import { USE_MOCKS } from '@/services/mockGate';
import { resetAllMockData } from '@/mocks/db';

const Section: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ icon, title, description, children }) => (
  <Card className="p-5 sm:p-6">
    <div className="flex items-start gap-3 mb-4">
      <div className="shrink-0 w-10 h-10 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-bold text-fg">{title}</h3>
        <p className="text-xs text-fg-muted mt-0.5">{description}</p>
      </div>
    </div>
    {children}
  </Card>
);

export const Settings: React.FC = () => {
  const { theme, resolvedTheme } = useTheme();
  const [resetOpen, setResetOpen] = useState(false);

  const handleReset = () => {
    resetAllMockData();
    toast.success('Datos de demostración restaurados. Recargando…');
    setTimeout(() => window.location.reload(), 700);
  };

  return (
    <>
      <PageHeader
        title="Configuración"
        description="Preferencias de la plataforma y estado de las integraciones."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Section
          icon={<Palette className="w-5 h-5" />}
          title="Apariencia"
          description="El tema se guarda en este navegador y se aplica a todo el sitio."
        >
          <ThemeToggle variant="group" />
          <p className="text-xs text-fg-muted mt-3">
            Preferencia actual: <strong className="text-fg">{theme}</strong>
            {theme === 'system' && (
              <>
                {' '}
                · el sistema está en modo{' '}
                <strong className="text-fg">{resolvedTheme === 'dark' ? 'oscuro' : 'claro'}</strong>
              </>
            )}
          </p>
        </Section>

        <Section
          icon={<Plug className="w-5 h-5" />}
          title="Integraciones"
          description="Servicios externos que consume la plataforma a través del backend."
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-2">
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">Google Drive</p>
                <p className="text-xs text-fg-muted">
                  Cuenta de servicio sobre la carpeta compartida del consejo
                </p>
              </div>
              <Badge variant={USE_MOCKS ? 'warning' : 'success'}>
                {USE_MOCKS ? 'Pendiente' : 'Conectado'}
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-2">
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">API CEIS HUB</p>
                <p className="text-xs text-fg-muted font-mono truncate">
                  {import.meta.env.VITE_API_URL || '/api'}
                </p>
              </div>
              <Badge variant={USE_MOCKS ? 'warning' : 'success'}>
                {USE_MOCKS ? 'Simulada' : 'Activa'}
              </Badge>
            </div>
          </div>
        </Section>

        {USE_MOCKS && (
          <Section
            icon={<Database className="w-5 h-5" />}
            title="Datos de demostración"
            description="El backend aún no está conectado; los cambios se guardan en este navegador."
          >
            <p className="text-xs text-fg-muted mb-4 leading-relaxed">
              Usuarios, roles, semilleros y documentos viven en el almacenamiento local del
              navegador. Restaurar devuelve todo al estado inicial y elimina lo que hayas creado
              durante las pruebas.
            </p>
            <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
              Restaurar datos iniciales
            </Button>
          </Section>
        )}

        <Section
          icon={<Monitor className="w-5 h-5" />}
          title="Entorno"
          description="Información técnica útil al reportar incidencias."
        >
          <dl className="text-xs space-y-2">
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Modo de compilación</dt>
              <dd className="font-mono text-fg">{import.meta.env.MODE}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Capa mock</dt>
              <dd className="font-mono text-fg">{USE_MOCKS ? 'activa' : 'inactiva'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Tema aplicado</dt>
              <dd className="font-mono text-fg">{resolvedTheme}</dd>
            </div>
          </dl>
        </Section>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Restaurar datos de demostración"
        message="Se perderán todos los semilleros, usuarios, roles y documentos que hayas creado durante las pruebas. La sesión actual se cerrará."
        confirmLabel="Restaurar"
      />
    </>
  );
};

export default Settings;
