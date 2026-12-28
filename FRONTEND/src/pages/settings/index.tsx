import React, { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Cat, Cloud, Images, LayoutTemplate, PanelBottom } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { FilterChip } from '@/components/ui/FilterChip';
import { PERMISSIONS } from '@/helpers/permissions';
import { PageHeader } from '@/layouts/PageHeader';
import { Section } from './components/Section';
import { ModuleEditor } from './components/ModuleEditor';
import { FooterEditor } from './components/FooterEditor';
import { GoogleIntegration } from './components/GoogleIntegration';
import { MascotEditor } from './components/MascotEditor';
import { MemoriesEditor } from './components/MemoriesEditor';

/** `id` va en la dirección (?tab=…). La primera es la inicial: ahí vuelve Google tras conectar la cuenta. */
const TABS = [
  {
    id: 'google',
    label: 'Google',
    icon: Cloud,
    title: 'Google Drive, Docs y Forms',
    description: 'La cuenta donde se crean los documentos y se publican los formularios, y sus carpetas.',
    Editor: GoogleIntegration,
  },
  {
    id: 'paginas',
    label: 'Páginas',
    icon: LayoutTemplate,
    title: 'Contenido de las páginas',
    description: 'Textos, imágenes, orden y visibilidad de las secciones de cada página pública: pilares, direcciones, comités…',
    Editor: ModuleEditor,
  },
  {
    id: 'recuerdos',
    label: 'Recuerdos',
    icon: Images,
    title: 'Recuerdos',
    description: 'Fotos de eventos pasados y del trabajo con los estudiantes, con un pie opcional. Se ven en el inicio.',
    Editor: MemoriesEditor,
  },
  {
    id: 'animacion',
    label: 'Animación',
    icon: Cat,
    title: 'Animación',
    description: 'Sale de detrás del logo en la barra del sitio; en celulares, en el pie de página. Elige una o sube tu GIF.',
    Editor: MascotEditor,
  },
  {
    id: 'pie',
    label: 'Pie de página',
    icon: PanelBottom,
    title: 'Pie de página del sitio',
    description: 'Texto, dirección y enlaces que aparecen al final de todas las páginas públicas.',
    Editor: FooterEditor,
  },
];

const SettingsTabs: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const active = TABS.find((t) => t.id === params.get('tab')) ?? TABS[0];
  // Una pestaña abierta sigue montada: al cambiar no se pierde lo que falta por guardar
  const [opened, setOpened] = useState<string[]>([active.id]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const open = (id: string) => {
    setOpened((ids) => [...new Set([...ids, active.id, id])]);
    setParams((prev) => {
      prev.set('tab', id);
      return prev;
    }, { replace: true });
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = TABS.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    open(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Configuración">
        {TABS.map(({ id, label, icon: Icon }, index) => (
          <span key={id} role="presentation" ref={(el) => { tabRefs.current[index] = el?.querySelector('button') ?? null; }}>
            <FilterChip
              role="tab"
              id={`tab-${id}`}
              aria-controls={`panel-${id}`}
              aria-selected={id === active.id}
              tabIndex={id === active.id ? 0 : -1}
              selected={id === active.id}
              onClick={() => open(id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className="inline-flex items-center gap-2 text-sm"
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </FilterChip>
          </span>
        ))}
      </div>

      {TABS.map(({ id, icon: Icon, title, description, Editor }) => (
        <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== active.id}>
          {(id === active.id || opened.includes(id)) && (
            <Section icon={<Icon className="h-5 w-5" />} title={title} description={description}>
              <Editor />
            </Section>
          )}
        </div>
      ))}
    </>
  );
};

export const Settings: React.FC = () => (
  <>
    <PageHeader title="Configuración" description="Cuenta de Google, contenido de las páginas públicas, recuerdos, animación y pie de página." />

    <Can
      do={PERMISSIONS.SETTINGS_UPDATE}
      fallback={
        <p className="rounded-xl bg-surface-2 p-4 text-sm text-fg-muted">
          Solo quien puede editar la configuración ve estas opciones.
        </p>
      }
    >
      <SettingsTabs />
    </Can>
  </>
);

export default Settings;
