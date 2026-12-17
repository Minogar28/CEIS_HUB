import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Newspaper, Pause, Play } from 'lucide-react';
import { mediaUrl } from '@/helpers/media';
import { cn, formatDate } from '@/helpers/utils';
import { useCarousel } from '@/hooks/useCarousel';
import type { NewsArticle } from '@/types/news.types';
import { Button } from './Button';

export interface HeroSlideCta {
  label: string;
  /** Ruta interna de react-router. Si se define, el CTA navega con <Link>. */
  to?: string;
  /** Acción local (p. ej. abrir un modal). Ignorado si se define `to`. */
  onClick?: () => void;
  icon?: React.ReactNode;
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
  /** Icono decorativo grande, se muestra atenuado a la derecha en pantallas grandes. */
  decorIcon?: React.ReactNode;
}

export interface HeroCarouselProps {
  slides: HeroSlide[];
  /** aria-label de la región del carrusel. */
  label: string;
  intervalMs?: number;
  className?: string;
}

const ctaButtonClassName: Record<NonNullable<HeroSlideCta['variant']>, string> = {
  solid: 'bg-white text-ceis-dark hover:bg-slate-100 shadow-xl font-bold',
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
        'relative rounded-2xl bg-gradient-to-br from-ceis-dark via-ceis-primary to-udec-blue text-white overflow-hidden shadow-[0_24px_60px_-28px_rgb(15_76_129/0.6)]',
        className
      )}
    >
      {/* Luz de marca; con foto, la portada de la diapositiva activa ocupa el fondo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-ceis-secondary/20 rounded-full blur-2xl pointer-events-none" />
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

      {/* Controles superiores: contador + play/pausa + flechas */}
      {hasControls && (
        <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-20 flex items-center gap-2">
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
      <div className="grid p-8 sm:p-14" aria-live={isPlaying ? 'off' : 'polite'}>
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
                'col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none',
                isActive
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2 pointer-events-none'
              )}
            >
              <div className="relative z-10 max-w-3xl space-y-4">
                {(slide.badge || slide.meta) && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {slide.badge && (
                      <span className="glass px-2.5 py-0.5 rounded-lg !bg-white/15 !border-white/25 text-xs font-semibold text-white">
                        {slide.badge}
                      </span>
                    )}
                    {slide.meta && <span className="text-xs text-white/75">{slide.meta}</span>}
                  </div>
                )}

                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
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
                      const buttonProps = {
                        size: 'lg' as const,
                        className: ctaButtonClassName[variant],
                        leftIcon: variant === 'outline' ? cta.icon : undefined,
                        rightIcon: variant === 'solid' ? cta.icon : undefined,
                        ...(variant === 'outline' ? { variant: 'outline' as const } : {}),
                      };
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

              {slide.decorIcon && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none"
                >
                  {slide.decorIcon}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dots de paginación */}
      {hasControls && (
        <div className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 z-20 flex items-center gap-1.5">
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
                  isActive ? 'w-6 bg-amber-400' : 'w-2 bg-white/40 hover:bg-white/60'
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

/**
 * Convierte un artículo de noticias en una diapositiva del HeroCarousel.
 * Compartido entre Home (vista previa) y News (destacadas) para no duplicar el mapeo.
 */
export function newsToHeroSlide(
  article: NewsArticle,
  cta: HeroSlideCta,
  eyebrow?: string
): HeroSlide {
  return {
    id: article.id,
    eyebrow,
    badge: article.category,
    meta: `Publicado el ${formatDate(article.publishedAt)} · ${article.readTime} de lectura`,
    title: article.title,
    description: article.excerpt,
    ctas: [cta],
    imageUrl: article.imageUrl,
    decorIcon: article.imageUrl ? undefined : <Newspaper className="w-56 h-56 stroke-[0.5]" />,
  };
}
