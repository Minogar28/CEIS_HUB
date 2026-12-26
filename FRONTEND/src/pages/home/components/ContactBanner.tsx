import React, { Suspense, lazy, useState } from 'react';
import { ChevronDown, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/helpers/utils';
import type { SiteSection } from '@/types/site.types';
import { sectionTitleClass } from './SectionHeading';

// Se descarga al abrirlo por primera vez: trae el formulario y la animación del avión
const ContactPanel = lazy(() => import('./ContactPanel'));

/** Invitación a escribir al CEIS, en el inicio y en Sobre el CEIS. El botón despliega ahí mismo la oficina y el formulario. */
export const ContactBanner: React.FC<{ section: SiteSection; panelId?: string }> = ({ section, panelId = 'contacto-inicio' }) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const toggle = () => {
    setMounted(true);
    setOpen((value) => !value);
  };

  return (
    <section>
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-surface p-6 sm:p-10 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <h2 className={sectionTitleClass}>{section.title}</h2>
          {section.subtitle && <p className="mt-2 text-sm leading-relaxed text-fg-muted sm:text-base">{section.subtitle}</p>}
          {section.eyebrow && <p className="mt-3 text-sm font-medium text-ceis-dark dark:text-ceis-secondary">{section.eyebrow}</p>}
        </div>
        <Button
          size="md"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="shrink-0"
          leftIcon={<Send className="h-4 w-4" aria-hidden />}
          rightIcon={<ChevronDown className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} aria-hidden />}
        >
          <span className="inline-flex items-center gap-2">Contactar al CEIS</span>
        </Button>
      </div>

      {/* Se despliega desde el botón (filas de grid de 0fr a 1fr): abre en 220 ms y cierra antes */}
      <div
        id={panelId}
        className={cn('grid transition-[grid-template-rows,opacity] ease-out', open ? 'grid-rows-[1fr] opacity-100 duration-[220ms]' : 'grid-rows-[0fr] opacity-0 duration-150')}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-6">
            {mounted && (
              <Suspense fallback={<Skeleton className="h-96 rounded-3xl" />}>
                <ContactPanel />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
