import React from 'react';
import { mediaUrl } from '@/helpers/media';
import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPlayToggle, CarouselPrevious } from './Carousel';

export interface CarouselPhoto {
  src: string;
  alt: string;
  caption?: string;
}

/** Galería de fotos: una a la vez, con pie opcional, flechas, puntos y pase automático pausable. */
/** `compact`: más angosta y baja (fotos de grupo dentro de una página con más contenido). */
export const PhotoCarousel: React.FC<{ photos: CarouselPhoto[]; label: string; autoplay?: boolean; size?: 'default' | 'compact' }> = ({
  photos,
  label,
  autoplay = true,
  size = 'default',
}) => {
  if (!photos.length) return null;
  const several = photos.length > 1;
  return (
    <Carousel
      loop={several}
      autoplay={several && autoplay ? 6000 : false}
      aria-label={label}
      className={size === 'compact' ? 'mx-auto w-full max-w-2xl' : undefined}
    >
      <CarouselContent>
        {photos.map((photo, i) => (
          <CarouselItem key={`${photo.src}-${i}`}>
            <figure className="overflow-hidden rounded-2xl border border-border bg-surface-2">
              <img
                src={mediaUrl(photo.src)}
                alt={photo.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                draggable={false}
                className={size === 'compact' ? 'max-h-80 w-full object-contain' : 'max-h-[70vh] w-full object-contain'}
              />
              {photo.caption && <figcaption className="px-4 py-3 text-sm text-fg-muted">{photo.caption}</figcaption>}
            </figure>
          </CarouselItem>
        ))}
      </CarouselContent>
      {several && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <CarouselPrevious />
          <div className="flex items-center gap-2">
            <CarouselDots />
            <CarouselPlayToggle />
          </div>
          <CarouselNext />
        </div>
      )}
    </Carousel>
  );
};
