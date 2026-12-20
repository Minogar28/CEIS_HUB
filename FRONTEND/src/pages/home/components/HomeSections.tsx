import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronDown, ClipboardList, ExternalLink, MapPin, Send } from 'lucide-react';
import { CoverflowGallery } from '@/components/dusk/CoverflowGallery';
import { Skeleton } from '@/components/ui/Skeleton';
import { GlowCard } from '@/components/effects/GlowCard';
import { Reveal } from '@/components/effects/Reveal';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { mediaUrl } from '@/helpers/media';
import { useReactionsFor } from '@/hooks/useReactions';
import { cn, formatDate, formatDateRange, parseDate } from '@/helpers/utils';
import { ROUTES } from '@/routes/routes';
import type { AcademicEvent } from '@/types/events.types';
import type { NewsArticle } from '@/types/news.types';
import type { PublicForm } from '@/types/forms.types';
import type { MemoryPhoto, SiteSection } from '@/types/site.types';

const MONTH = new Intl.DateTimeFormat('es-CO', { month: 'short' });
const focusRing = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary';
const headingClass = 'text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-fg';

const ListHeading: React.FC<{ title: string; to: string; linkLabel: string }> = ({ title, to, linkLabel }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-border-strong pb-3">
    <h2 className={headingClass}>{title}</h2>
    <Link to={to} className="inline-flex shrink-0 items-center gap-1 rounded text-sm font-medium text-ceis-dark hover:underline underline-offset-4 dark:text-ceis-secondary">
      {linkLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
    </Link>
  </div>
);

const titleClass =
  'block text-base font-semibold leading-snug text-fg text-pretty group-hover:underline underline-offset-4 decoration-border-strong';
/** El enlace cubre toda la tarjeta; el corazón queda por encima (z-10). */
const coverLink = cn('after:absolute after:inset-0 after:z-[2] after:rounded-2xl', focusRing, 'focus-visible:rounded');

const DateBadge: React.FC<{ date: string; large?: boolean }> = ({ date, large }) => {
  const start = parseDate(date);
  return (
    <span
      className={cn(
        'flex shrink-0 flex-col items-center justify-center rounded-xl bg-ceis-dark leading-none text-white',
        large ? 'h-16 w-16' : 'h-14 w-14'
      )}
      aria-hidden
    >
      <span className={cn('font-semibold tabular-nums', large ? 'text-2xl' : 'text-xl')}>{start.getDate()}</span>
      <span className="mt-1 text-xs capitalize">{MONTH.format(start).replace('.', '')}</span>
    </span>
  );
};

const SkeletonCards: React.FC<{ count: number }> = ({ count }) => (
  <ul className="mt-5 space-y-3" aria-hidden>
    {Array.from({ length: count }, (_, i) => (
      <li key={i} className="h-28 animate-pulse rounded-2xl bg-surface-3 motion-reduce:animate-none" />
    ))}
  </ul>
);

/** Agenda: tarjetas con foco de luz (React Bits · SpotlightCard) que aparecen escalonadas. */
export const EventsSection: React.FC<{ section: SiteSection; events: AcademicEvent[]; isLoading?: boolean }> = ({
  section,
  events,
  isLoading,
}) => {
  useReactionsFor('events', events.map((e) => e.id));
  return (
    <section>
      <ListHeading title={section.title} to={ROUTES.events} linkLabel="Ver todos" />
      {isLoading ? (
        <SkeletonCards count={3} />
      ) : events.length === 0 ? (
        <p className="py-5 text-sm text-fg-muted">No hay eventos con inscripciones abiertas.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {events.map((evt, i) => (
            <Reveal as="li" key={evt.id} index={i}>
              <GlowCard className="group">
                <div className="relative flex gap-4 p-4 sm:gap-5 sm:p-5">
                  <DateBadge date={evt.startDate} large={i === 0} />
                  <div className="min-w-0 flex-1">
                    <Link to={ROUTES.events} className={cn(titleClass, coverLink)}>
                      {evt.title}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-fg-muted">{evt.description}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
                        <span className="rounded-md bg-surface-3 px-2 py-0.5 font-medium text-fg">{evt.type}</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" aria-hidden /> {formatDateRange(evt.startDate, evt.endDate)}
                        </span>
                        {evt.location && (
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /> <span className="truncate">{evt.location}</span>
                          </span>
                        )}
                      </span>
                      <ReactionHeart type="events" id={evt.id} title={evt.title} />
                    </div>
                  </div>
                </div>
              </GlowCard>
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
};

/** La más reciente va destacada con su portada; las demás, compactas. */
export const NewsSection: React.FC<{ section: SiteSection; news: NewsArticle[]; isLoading?: boolean }> = ({
  section,
  news,
  isLoading,
}) => {
  useReactionsFor('news', news.map((n) => n.id));
  const [lead, ...rest] = news;
  return (
    <section>
      <ListHeading title={section.title} to={ROUTES.news} linkLabel="Ver todas" />
      {isLoading ? (
        <SkeletonCards count={2} />
      ) : !lead ? (
        <p className="py-5 text-sm text-fg-muted">Aún no hay noticias publicadas.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          <Reveal as="li">
            <GlowCard className="group">
              <div className="relative">
                {lead.imageUrl && (
                  <div className="aspect-[16/7] overflow-hidden border-b border-border">
                    <img
                      src={mediaUrl(lead.imageUrl)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </div>
                )}
                <div className="p-4 sm:p-5">
                  <p className="text-xs text-fg-muted">
                    <span className="font-semibold text-ceis-dark dark:text-ceis-secondary">{lead.category}</span> ·{' '}
                    {formatDate(lead.publishedAt)}
                  </p>
                  <Link to={ROUTES.news} className={cn(titleClass, coverLink, 'mt-1.5 text-lg')}>
                    {lead.title}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-fg-muted">{lead.excerpt}</p>
                  <div className="mt-3 flex justify-end">
                    <ReactionHeart type="news" id={lead.id} title={lead.title} />
                  </div>
                </div>
              </div>
            </GlowCard>
          </Reveal>
          {rest.map((item, i) => (
            <Reveal as="li" key={item.id} index={i + 1}>
              <GlowCard className="group">
                <div className="relative flex items-start justify-between gap-4 p-4 sm:p-5">
                  <div className="min-w-0">
                    <Link to={ROUTES.news} className={cn(titleClass, coverLink)}>
                      {item.title}
                    </Link>
                    <p className="mt-1.5 text-xs text-fg-muted">
                      {item.category} · {formatDate(item.publishedAt)}
                    </p>
                  </div>
                  <ReactionHeart type="news" id={item.id} title={item.title} />
                </div>
              </GlowCard>
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
};

/** «Recuerdos»: fotos de eventos pasados y del trabajo con los estudiantes, en carrusel. */
export const MemoriesSection: React.FC<{ photos: MemoryPhoto[] }> = ({ photos }) => (
  <section aria-labelledby="recuerdos">
    <div className="border-b border-border-strong pb-3">
      <h2 id="recuerdos" className={headingClass}>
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
    <div className="border-b border-border-strong pb-3">
      <h2 id="formularios-abiertos" className={headingClass}>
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
    <section className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-surface p-6 sm:p-10 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <h2 className={headingClass}>{section.title}</h2>
          {section.subtitle && <p className="mt-2 text-sm leading-relaxed text-fg-muted sm:text-base">{section.subtitle}</p>}
          {section.eyebrow && <p className="mt-3 text-sm font-medium text-ceis-dark dark:text-ceis-secondary">{section.eyebrow}</p>}
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-xl bg-ceis-dark px-5 text-sm font-semibold text-white shadow-sm transition-[transform,box-shadow,background-color] duration-200 hover:bg-udec-blue hover:shadow-[0_10px_28px_-8px_var(--color-ceis-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
        >
          {/* Brillo que cruza el botón al pasar el cursor */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100 motion-safe:group-hover:animate-[shine_0.9s_ease-out]"
          />
          <Send
            className="h-4 w-4 transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-rotate-12"
            aria-hidden
          />
          Contactar al CEIS
          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      </div>

      {/* Se despliega con una transición de altura (filas de grid de 0fr a 1fr) */}
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          {mounted && (
            <Suspense fallback={<Skeleton className="h-96 rounded-3xl" />}>
              <ContactPanel />
            </Suspense>
          )}
        </div>
      </div>
    </section>
  );
};
