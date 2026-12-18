import React from 'react';
import { Cloud, Images, LayoutTemplate, PanelBottom } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import { PageHeader } from '@/layouts/PageHeader';
import { Section } from './components/Section';
import { ModuleEditor } from './components/ModuleEditor';
import { FooterEditor } from './components/FooterEditor';
import { GoogleIntegration } from './components/GoogleIntegration';
import { MemoriesEditor } from './components/MemoriesEditor';

export const Settings: React.FC = () => (
  <>
    <PageHeader title="Configuración" description="Cuenta de Google, contenido de las páginas públicas, recuerdos y pie de página." />

    <Can
      do={PERMISSIONS.SETTINGS_UPDATE}
      fallback={
        <p className="rounded-xl bg-surface-2 p-4 text-sm text-fg-muted">
          Solo quien puede editar la configuración ve estas opciones.
        </p>
      }
    >
      <div className="space-y-4">
        <Section
          icon={<Cloud className="h-5 w-5" />}
          title="Google Drive, Docs y Forms"
          description="La cuenta donde se crean los documentos y se publican los formularios, y sus carpetas."
        >
          <GoogleIntegration />
        </Section>
        <Section
          icon={<LayoutTemplate className="h-5 w-5" />}
          title="Contenido de las páginas"
          description="Textos, imágenes, orden y visibilidad de las secciones de cada página pública: pilares, direcciones, comités…"
        >
          <ModuleEditor />
        </Section>
        <Section
          icon={<Images className="h-5 w-5" />}
          title="Recuerdos"
          description="Fotos de eventos pasados y del trabajo con los estudiantes, con un pie opcional. Se ven en el inicio."
        >
          <MemoriesEditor />
        </Section>
        <Section
          icon={<PanelBottom className="h-5 w-5" />}
          title="Pie de página del sitio"
          description="Texto, dirección y enlaces que aparecen al final de todas las páginas públicas."
        >
          <FooterEditor />
        </Section>
      </div>
    </Can>
  </>
);

export default Settings;
