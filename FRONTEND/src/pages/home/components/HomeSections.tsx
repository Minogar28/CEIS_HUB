import React from 'react';
import { ClipboardList, ExternalLink } from 'lucide-react';
import { CoverflowGallery } from '@/components/dusk/CoverflowGallery';
import { GlowCard } from '@/components/effects/GlowCard';
import { Reveal } from '@/components/effects/Reveal';
import { cn } from '@/helpers/utils';
import type { PublicForm } from '@/types/forms.types';
import type { MemoryPhoto } from '@/types/site.types';
import { sectionTitleClass } from './SectionHeading';

const titleClass = 'block text-base font-semibold leading-snug text-fg text-pretty group-hover:underline underline-offset-4 decoration-border-strong';
/** El enlace cubre toda la tarjeta. */
const coverLink = 'after:absolute after:inset-0 after:z-[2] after:rounded-2xl focus-visible:rounded focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary';

/** «Recuerdos»: fotos de eventos pasados y del trabajo con los estudiantes, en carrusel. */
export const MemoriesSection: React.FC<{ photos: MemoryPhoto[] }> = ({ photos }) => (
  <section aria-labelledby="recuerdos">
    <div className="border-b-2 border-border-strong pb-3">
      <h2 id="recuerdos" className={sectionTitleClass}>
        Recuerdos
      </h2>
      <p className="mt-1 text-sm text-fg-muted">Eventos pasados y trabajo con los estudiantes.</p>
    </div>
    <div className="mx-auto mt-5 max-w-4xl">
      <CoverflowGallery
        label="Recuerdos del CEIS"
        photos={photos.map((p, i) => ({ src: p.image, alt: p.caption || `Recuerdo ${i + 1} de ${photos.length}`, caption: p.caption }))}
      />
    </div>
  </section>
);

/** Formularios abiertos marcados para el sitio (Formularios → «Mostrarlo en el sitio»). */
export const FormsSection: React.FC<{ forms: PublicForm[] }> = ({ forms }) => (
  <section aria-labelledby="formularios-abiertos">
    <div className="border-b-2 border-border-strong pb-3">
      <h2 id="formularios-abiertos" className={sectionTitleClass}>
        Formularios abiertos
      </h2>
    </div>
    <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {forms.map((form, i) => (
        <Reveal as="li" key={form.id} index={i}>
          <GlowCard className="group">
            <div className="relative flex h-full flex-col p-5">
              <ClipboardList className="h-5 w-5 text-ceis-dark dark:text-ceis-secondary" aria-hidden />
              <a href={form.url} target="_blank" rel="noreferrer" className={cn(titleClass, coverLink, 'mt-3')}>
                {form.title}
                <span className="sr-only"> (abre Google Forms en otra pestaña)</span>
              </a>
              {form.description && <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-fg-muted">{form.description}</p>}
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-ceis-dark dark:text-ceis-secondary">
                Responder <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </span>
            </div>
          </GlowCard>
        </Reveal>
      ))}
    </ul>
  </section>
);
