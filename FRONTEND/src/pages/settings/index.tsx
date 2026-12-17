import React from 'react';
import { Monitor, Palette, PanelBottom, Plug } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSettings } from './hooks/useSettings';
import { apiDisplayUrl } from './helpers/settings';
import { Section } from './components/Section';
import { FooterEditor } from './components/FooterEditor';

export const Settings: React.FC = () => {
  const { theme, resolvedTheme, health, isCheckingHealth } = useSettings();
  const apiStatus = isCheckingHealth
    ? { variant: 'secondary' as const, label: 'Comprobando…' }
    : health
      ? { variant: 'success' as const, label: 'Activa' }
      : { variant: 'danger' as const, label: 'Sin conexión' };
  const driveStatus = !health
    ? { variant: 'secondary' as const, label: 'Desconocido' }
    : health.storage === 'drive'
      ? { variant: 'success' as const, label: 'Conectado' }
      : { variant: 'warning' as const, label: 'Almacenamiento local' };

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
              <Badge variant={driveStatus.variant}>{driveStatus.label}</Badge>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-2">
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">API CEIS HUB</p>
                <p className="text-xs text-fg-muted font-mono truncate">{apiDisplayUrl}</p>
              </div>
              <Badge variant={apiStatus.variant}>{apiStatus.label}</Badge>
            </div>
          </div>
        </Section>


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
              <dt className="text-fg-muted">Tema aplicado</dt>
              <dd className="font-mono text-fg">{resolvedTheme}</dd>
            </div>
          </dl>
        </Section>
        <Can do={PERMISSIONS.SETTINGS_UPDATE}>
          <div className="lg:col-span-2">
            <Section
              icon={<PanelBottom className="w-5 h-5" />}
              title="Pie de página del sitio"
              description="Texto, dirección y enlaces que aparecen al final de todas las páginas públicas."
            >
              <FooterEditor />
            </Section>
          </div>
        </Can>
      </div>
    </>
  );
};

export default Settings;
