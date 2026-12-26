import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Newspaper, Pause, Play } from 'lucide-react';
import { LOGO_LARGE_URL } from '@/config/brand';
import { mediaUrl } from '@/helpers/media';
import { cn } from '@/helpers/utils';
import { useCarousel } from '@/hooks/useCarousel';
import type { SectionIcon } from '@/types/site.types';
import { ContentIcon } from './ContentIcon';
import { buttonClasses } from './buttonStyles';

export interface HeroSlideCta {
  label: string;
  /** Ruta interna (navega con <Link>) o enlace externo https://… (abre otra pestaña). */
  to?: string;
  /** Estado de navegación que acompaña a `to`. */
  state?: unknown;
  /** Acción local (p. ej. abrir un modal). Ignorado si se define `to`. */
  onClick?: () => void;
  /** Ícono del botón por nombre: los hooks entregan datos y aquí se decide qué pintar. */
  icon?: SectionIcon | 'arrow';
  variant?: 'solid' | 'outline';
}

export interface HeroSlide {
  id: string;
  /** Contexto corto bajo el título, p. ej. "Universidad de Cartagena". */
  eyebrow?: string;
  /** Etiqueta de categoría, p. ej. "CONVOCATORIA 2025". */
  badge?: string;
  /** Metadatos cortos bajo el badge, p. ej. "20 de Agosto, 2026 · 3 min de lectura". */
  meta?: string;
  title: string;
  /** Fragmento del título resaltado en el color secundario de la marca. */
  titleHighlight?: string;
  /** Foto de fondo (portada de la noticia). Se oscurece para que el texto se lea. */
  imageUrl?: string;
  description: string;
  ctas: HeroSlideCta[];
  /** Decoración grande a la derecha en pantallas grandes: la insignia del CEIS o un periódico. */
  decor?: 'logo' | 'news';
}

const CtaIcon: React.FC<{ name: NonNullable<HeroSlideCta['icon']> }> = ({ name }) =>
  name === 'arrow' ? <ArrowRight className="h-4 w-4" /> : <ContentIcon name={name} className="h-4 w-4" />;

const SlideDecor: React.FC<{ kind: NonNullable<HeroSlide['decor']> }> = ({ kind }) =>
  kind === 'logo' ? (
    // La insignia ya es circular y trae su fondo: solo un aro sutil y sombra
    <img
      src={LOGO_LARGE_URL}
      alt=""
      width={288}
      height={288}
      className="h-56 w-56 rounded-full object-cover ring-1 ring-white/25 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.55)]"
    />
  ) : (
    <Newspaper className="h-56 w-56 stroke-[0.5] opacity-15" />
  );

/** Llamada a la acción: un enlace con aspecto de botón (nunca uno dentro del otro) o un botón. */
const SlideAction: React.FC<{ cta: HeroSlideCta; size: 'md' | 'lg'; tabIndex?: number }> = ({ cta, size, tabIndex }) => {
  const variant = cta.variant ?? 'solid';
  const icon = cta.icon && <CtaIcon name={cta.icon} />;
  const className = buttonClasses({ variant: variant === 'outline' ? 'outline' : 'primary', size, className: ctaButtonClassName[variant] });
  const content = (
    <>
      {variant === 'outline' && icon}
      <span>{cta.label}</span>
      {variant === 'solid' && icon}
    </>
  );
  if (cta.to && /^(https?:\/\/|mailto:)/.test(cta.to)) {
    return (
      <a href={cta.to} target="_blank" rel="noreferrer" tabIndex={tabIndex} className={className}>
        {content}
      </a>
    );
  }
  return cta.to ? (
    <Link to={cta.to} state={cta.state} tabIndex={tabIndex} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={cta.onClick} tabIndex={tabIndex} className={className}>
      {content}
    </button>
  );
};

export interface HeroCarouselProps {
  slides: HeroSlide[];
  /** aria-label de la región del carrusel. */
  label: string;
  intervalMs?: number;
  className?: string;
  /** Menos alto, para páginas donde debajo hay un listado que debe verse. */
  compact?: boolean;
}

const ctaButtonClassName: Record<NonNullable<HeroSlideCta['variant']>, string> = {
  solid: 'bg-white text-ceis-dark hover:bg-slate-100 shadow-none font-semibold focus-visible:ring-white focus-visible:ring-offset-ceis-dark',
  outline: 'border-white/40 text-white hover:bg-white/10 font-semibold focus-visible:ring-white focus-visible:ring-offset-ceis-dark',
};

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  slides,
  label,
  intervalMs = 6000,
  className,
  compact = false,
}) => {
  const { activeIndex, isPlaying, next, prev, goTo, togglePlay, pause, resume } = useCarousel({
    count: slides.length,
    intervalMs,
  });

  if (slides.length === 0) return null;

  const hasControls = slides.length > 1;
  const total = slides.length;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!hasControls) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={hasControls ? pause : undefined}
      onMouseLeave={hasControls ? resume : undefined}
      onFocus={hasControls ? pause : undefined}
      onBlur={hasControls ? resume : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        'relative rounded-2xl bg-ceis-dark text-white overflow-hidden',
        className
      )}
    >
      {/* Con foto, la portada de la diapositiva activa ocupa el fondo */}
      {slides.map((slide, index) =>
        slide.imageUrl ? (
          <div
            key={`bg-${slide.id}`}
            aria-hidden="true"
            className={cn(
              'absolute inset-0 transition-opacity duration-700 ease-out',
              index === activeIndex ? 'opacity-100' : 'opacity-0'
            )}
          >
            <img src={mediaUrl(slide.imageUrl)} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-ceis-dark/95 via-ceis-dark/80 to-ceis-dark/40" />
          </div>
        ) : null
      )}

      {/* Controles (al pie en el celular): contador + play/pausa + flechas */}
      {hasControls && (
        <div className="absolute bottom-4 left-6 sm:bottom-auto sm:left-auto sm:top-8 sm:right-8 z-20 flex items-center gap-2">
          <span className="text-xs font-semibold tabular-nums text-white/80 mr-1">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar rotación automática' : 'Reanudar rotación automática'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={prev}
            aria-label="Diapositiva anterior"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Siguiente diapositiva"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Diapositivas apiladas (todas ocupan la misma celda de grid) */}
      <div className={cn('grid', compact ? 'p-6 pb-20 sm:px-10 sm:py-8' : 'p-8 pb-20 sm:p-14')} aria-live={isPlaying ? 'off' : 'polite'}>
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${total}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className={cn(
                'col-start-1 row-start-1 self-center transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none',
                isActive
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2 pointer-events-none'
              )}
            >
              <div className={cn('relative z-10 max-w-3xl', compact ? 'space-y-3' : 'space-y-4')}>
                {(slide.badge || slide.meta) && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {slide.badge && (
                      <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white">
                        {slide.badge}
                      </span>
                    )}
                    {slide.meta && <span className="text-xs text-white/75">{slide.meta}</span>}
                  </div>
                )}

                <h2 className={cn('font-bold tracking-[-0.03em] leading-[1.1] text-balance', compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl')}>
                  {slide.title}
                  {slide.titleHighlight && (
                    <>
                      {' '}
                      <span className="text-ceis-secondary">
                        {slide.titleHighlight}
                      </span>
                    </>
                  )}
                </h2>

                <p className={cn('text-white/85 leading-relaxed max-w-2xl', compact ? 'line-clamp-2 text-sm sm:text-base' : 'text-base sm:text-lg')}>
                  {slide.description}
                </p>
                {slide.eyebrow && !compact && <p className="text-sm text-white/70">{slide.eyebrow}</p>}

                {slide.ctas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    {slide.ctas.map((cta) => (
                      <SlideAction key={cta.label} cta={cta} size={compact ? 'md' : 'lg'} tabIndex={isActive ? undefined : -1} />
                    ))}
                  </div>
                )}
              </div>

              {slide.decor && !compact && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex absolute right-14 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <SlideDecor kind={slide.decor} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dots de paginación */}
      {hasControls && (
        <div className="absolute bottom-6 right-4 sm:bottom-6 sm:right-8 z-20 flex items-center">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ir a la diapositiva ${index + 1}`}
                aria-current={isActive}
                className="group flex h-7 min-w-6 items-center justify-center rounded-full px-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 cursor-pointer"
              >
                <span className={cn('block h-2 rounded-full transition-all', isActive ? 'w-6 bg-white' : 'w-2 bg-white/40 group-hover:bg-white/60')} />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default HeroCarousel;
