import React from 'react';
import { ArrowUp } from 'lucide-react';
import { useScrollInfo } from '@/states/ScrollContext';
import { cn } from '@/helpers/utils';

export interface BackToTopProps {
  threshold?: number;
  className?: string;
}

/**
 * Botón flotante que aparece suavemente tras superar un umbral de scroll
 * y permite volver a la parte superior de la página con desplazamiento suave.
 * Lee del ScrollProvider compartido (ver src/context/ScrollContext.tsx) en vez
 * de suscribir su propio listener de scroll.
 */
export const BackToTop: React.FC<BackToTopProps> = ({ threshold = 400, className }) => {
  const { scrollY } = useScrollInfo();
  const isVisible = scrollY > threshold;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Volver al inicio de la página"
      className={cn(
        'fixed bottom-6 right-6 z-40 p-3 rounded-2xl bg-surface/90 backdrop-blur-md border border-border text-fg-muted hover:text-fg hover:bg-surface-3 shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ceis-primary cursor-pointer animate-in fade-in zoom-in-95',
        className
      )}
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
};

export default BackToTop;
