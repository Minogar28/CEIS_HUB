/**
 * Carrusel coverflow 3D de DuskUI (https://duskui.com, bloque "coverflow-carousel"),
 * adaptado al proyecto: mismas piezas que Carousel.tsx y `cn` de `@/helpers/utils`.
 * La diapositiva elegida mira de frente y las vecinas se inclinan y retroceden (la atenuación
 * viene apagada: con texto o fotos de grupo dejaba de leerse); cada fotograma sale del motion value de la pista, así sigue el dedo al
 * arrastrar sin volver a renderizar. Con movimiento reducido la inclinación se reduce a la mitad.
 */
import * as React from 'react';
import { motion, useReducedMotion, useTransform } from 'motion/react';

import {
  Carousel,
  CarouselItem,
  useCarouselSlide,
  type CarouselItemProps,
  type CarouselProps,
} from './Carousel';
import { cn } from '@/helpers/utils';

const CoverflowContext = React.createContext({ rotate: 42, depth: 140, overlap: 0.18, fade: 0, dim: 0 });

export interface CoverflowCarouselProps extends Omit<CarouselProps, 'align'> {
  /** Inclinación máxima de las diapositivas laterales, en grados. */
  rotate?: number;
  /** Cuánto retroceden las laterales, en px. */
  depth?: number;
  /** Cuánto se meten detrás de la elegida (0–0.5 del ancho de una slide). */
  overlap?: number;
  /** Opacidad que pierde cada slide de distancia (0–0.5). Déjala en 0 si las laterales llevan texto. */
  fade?: number;
  /** Oscurecimiento (brightness) de las laterales (0–1). 0 = sin oscurecer, para tarjetas con texto. */
  dim?: number;
}

/**
 * Carrusel coverflow: haz `CarouselItem` por `CoverflowItem` y da a las slides un
 * ancho menor que el visor (p. ej. `basis-1/2`). Repite por defecto (`loop`).
 */
export function CoverflowCarousel({
  rotate = 42,
  depth = 140,
  overlap = 0.18,
  fade = 0,
  dim = 0,
  loop = true,
  className,
  ...props
}: CoverflowCarouselProps) {
  const reduceMotion = useReducedMotion();
  const value = React.useMemo(
    () => ({ rotate: reduceMotion ? rotate / 2 : rotate, depth, overlap, fade, dim }),
    [reduceMotion, rotate, depth, overlap, fade, dim]
  );
  return (
    <CoverflowContext.Provider value={value}>
      <Carousel
        align="center"
        loop={loop}
        className={cn(
          '[&_[data-slot=carousel-viewport]]:[perspective:1200px]',
          '[&_[data-slot=carousel-content]]:[transform-style:preserve-3d]',
          className
        )}
        {...props}
      />
    </CoverflowContext.Provider>
  );
}

/** Una slide coverflow. Pon dentro la tarjeta o imagen; recibe la transformación 3D. */
export function CoverflowItem({ className, children, ...props }: CarouselItemProps) {
  return (
    <CarouselItem className={cn('basis-1/2 [transform-style:preserve-3d]', className)} {...props}>
      <CoverflowFace>{children}</CoverflowFace>
    </CarouselItem>
  );
}

function CoverflowFace({ children }: { children: React.ReactNode }) {
  const { progress } = useCarouselSlide();
  const { rotate, depth, overlap, fade, dim } = React.useContext(CoverflowContext);

  const clamped = useTransform(progress, (p) => Math.max(-2, Math.min(2, p)));
  const rotateY = useTransform(clamped, (p) => Math.max(-1, Math.min(1, p)) * -rotate);
  const z = useTransform(clamped, (p) => -Math.abs(p) * depth);
  // Las laterales se acercan al centro para meterse detrás de la elegida
  const x = useTransform(clamped, (p) => `${-p * overlap * 100}%`);
  const opacity = useTransform(clamped, (p) => 1 - Math.min(Math.abs(p), 2) * fade);
  const brightness = useTransform(clamped, (p) => `brightness(${1 - Math.min(Math.abs(p), 1) * dim})`);

  return (
    <motion.div
      className="relative h-full origin-center will-change-transform"
      style={{ rotateY, z, x, opacity, filter: brightness }}
    >
      {children}
    </motion.div>
  );
}
