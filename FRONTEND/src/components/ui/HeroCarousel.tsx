import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Newspaper, Pause, Play } from 'lucide-react';
import { LOGO_LARGE_URL } from '@/config/brand';
import { mediaUrl } from '@/helpers/media';
import { cn } from '@/helpers/utils';
import { useCarousel } from '@/hooks/useCarousel';
import type { SectionIcon } from '@/types/site.types';
import { ContentIcon } from './ContentIcon';
import { Button } from './Button';

export interface HeroSlideCta {
  label: string;
  /** Ruta interna (navega con <Link>) o enlace externo https://… (abre otra pestaña). */
  to?: string;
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

export interface HeroCarouselProps {
  slides: HeroSlide[];
  /** aria-label de la región del carrusel. */
  label: string;
  intervalMs?: number;
  className?: string;
}

const ctaButtonClassName: Record<NonNullable<HeroSlideCta['variant']>, string> = {
  solid: 'bg-none bg-white text-ceis-dark hover:bg-slate-100 shadow-none font-semibold',
  outline: 'border-white/40 text-white hover:bg-white/10 font-semibold',
};

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  slides,
  label,
  intervalMs = 6000,
  className,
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
        <div className="absolute bottom-5 left-8 sm:bottom-auto sm:left-auto sm:top-8 sm:right-8 z-20 flex items-center gap-2">
          <span className="text-xs font-semibold tabular-nums text-white/80 mr-1">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar rotación automática' : 'Reanudar rotación automática'}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={prev}
            aria-label="Noticia anterior"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Siguiente noticia"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Diapositivas apiladas (todas ocupan la misma celda de grid) */}
      <div className="grid p-8 pb-20 sm:p-14" aria-live={isPlaying ? 'off' : 'polite'}>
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
              <div className="relative z-10 max-w-3xl space-y-4">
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

                <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-balance">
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

                <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
                  {slide.description}
                </p>
                {slide.eyebrow && <p className="text-sm text-white/70">{slide.eyebrow}</p>}

                {slide.ctas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    {slide.ctas.map((cta) => {
                      const variant = cta.variant ?? 'solid';
                      const icon = cta.icon && <CtaIcon name={cta.icon} />;
                      const buttonProps = {
                        size: 'lg' as const,
                        className: ctaButtonClassName[variant],
                        leftIcon: variant === 'outline' ? icon : undefined,
                        rightIcon: variant === 'solid' ? icon : undefined,
                        ...(variant === 'outline' ? { variant: 'outline' as const } : {}),
                      };
                      if (cta.to && /^(https?:\/\/|mailto:)/.test(cta.to)) {
                        return (
                          <a key={cta.label} href={cta.to} target="_blank" rel="noreferrer" tabIndex={isActive ? undefined : -1}>
                            <Button {...buttonProps} tabIndex={-1}>
                              {cta.label}
                            </Button>
                          </a>
                        );
                      }
                      return cta.to ? (
                        <Link key={cta.label} to={cta.to} tabIndex={isActive ? undefined : -1}>
                          <Button {...buttonProps}>{cta.label}</Button>
                        </Link>
                      ) : (
                        <Button
                          key={cta.label}
                          onClick={cta.onClick}
                          tabIndex={isActive ? undefined : -1}
                          {...buttonProps}
                        >
                          {cta.label}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>

              {slide.decor && (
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
        <div className="absolute bottom-7 right-8 sm:bottom-8 sm:right-8 z-20 flex items-center gap-1.5">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ir a la diapositiva ${index + 1}`}
                aria-current={isActive}
                className={cn(
                  'h-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white/70 cursor-pointer',
                  isActive ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};

export default HeroCarousel;
