import React from 'react';
import { useScrollInfo } from '@/states/ScrollContext';
import { cn } from '@/helpers/utils';

export interface ScrollProgressBarProps {
  className?: string;
}

/**
 * Barra de progreso de lectura opt-in fijada en la parte superior de la ventana.
 * Lee del ScrollProvider compartido (ver src/context/ScrollContext.tsx) en vez
 * de suscribir su propio listener de scroll.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({ className }) => {
  const { progress } = useScrollInfo();

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Progreso de lectura"
      className={cn(
        'fixed top-0 left-0 right-0 h-1 z-60 pointer-events-none bg-transparent',
        className
      )}
    >
      <div
        className="h-full bg-gradient-to-r from-ceis-primary via-ceis-secondary to-ceis-accent transition-all duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

export default ScrollProgressBar;
