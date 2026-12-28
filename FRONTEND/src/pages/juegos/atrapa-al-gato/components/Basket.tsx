import React from 'react';
import { cn } from '@/helpers/utils';

/** La canasta va en dos capas para que el gato caiga dentro: el fondo detrás de él y el frente delante. */
export const Basket = React.forwardRef<HTMLDivElement, { layer: 'atras' | 'frente' }>(({ layer }, ref) => (
  <div ref={ref} className={cn('juego-canasta absolute left-0 top-0 will-change-transform', layer === 'atras' ? 'z-10' : 'z-30')}>
    <div style={{ backgroundImage: `url(${layer === 'atras' ? '/juego-canasta-atras.png' : '/juego-canasta.png'})` }} />
  </div>
));

Basket.displayName = 'Basket';
