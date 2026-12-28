/**
 * Galería de fotos en coverflow 3D (DuskUI): la foto activa de frente y las
 * vecinas inclinadas y retrocedidas. Las fotos llenan la tarjeta (se recorta lo que sobra). Sigue el arrastre en cada
 * fotograma y el autoplay se pausa con hover, foco, arrastre y pestaña oculta.
 * Con una sola foto se muestra fija; sin fotos no pinta nada.
 */
import React from 'react';
import { mediaUrl } from '@/helpers/media';
import { CarouselContent, CarouselDots, CarouselNext, CarouselPlayToggle, CarouselPrevious } from './Carousel';
import { CoverflowCarousel, CoverflowItem } from './CoverflowCarousel';

export interface CoverflowPhoto {
  src: string;
  alt: string;
  caption?: string;
}

const figure = (photo: CoverflowPhoto, eager = false) => (
  <figure className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface">
    <img
      src={mediaUrl(photo.src)}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      className="min-h-0 w-full flex-1 bg-surface-3 object-cover"
    />
    {photo.caption && <figcaption className="px-4 py-3 text-sm text-fg-muted">{photo.caption}</figcaption>}
  </figure>
);

export const CoverflowGallery: React.FC<{ photos: CoverflowPhoto[]; label: string; autoplay?: boolean }> = ({
  photos,
  label,
  autoplay = true,
}) => {
  if (!photos.length) return null;

  if (photos.length === 1) {
    return <div className="mx-auto w-full max-w-2xl">{figure(photos[0], true)}</div>;
  }

  return (
    <CoverflowCarousel autoplay={autoplay ? 6000 : false} aria-label={label} rotate={30} depth={120}>
      <CarouselContent className="gap-4 sm:gap-6">
        {photos.map((photo, i) => (
          <CoverflowItem key={`${photo.src}-${i}`} className="aspect-[4/3] basis-[78%] sm:basis-[60%] lg:aspect-[3/2] lg:basis-1/2">
            {figure(photo, i === 0)}
          </CoverflowItem>
        ))}
      </CarouselContent>
      <div className="mt-4 flex items-center justify-between gap-3">
        <CarouselPrevious />
        <div className="flex items-center gap-2">
          <CarouselDots />
          <CarouselPlayToggle />
        </div>
        <CarouselNext />
      </div>
    </CoverflowCarousel>
  );
};

export default CoverflowGallery;
