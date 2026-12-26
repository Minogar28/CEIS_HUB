import React, { useEffect, useRef } from 'react';

const STEP_MS = 45;
const DURATION_MS = 200;

/**
 * Entrada breve para lo que aparece al desplazar. El contenido está visible desde el principio:
 * la animación solo se lanza cuando algo que estaba fuera de pantalla se acerca, así que se lee
 * igual si el observador no corre, al imprimir o con movimiento reducido.
 */
export const Reveal: React.FC<{
  index?: number;
  as?: 'div' | 'li';
  className?: string;
  children: React.ReactNode;
}> = ({ index = 0, as: Tag = 'div', className, children }) => {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('animate' in element) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let first = true;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasInViewOnLoad = first && entry.isIntersecting;
        first = false;
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (wasInViewOnLoad || element.contains(document.activeElement)) return;
        animation = element.animate(
          [
            { opacity: 0, translate: '0 8px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: DURATION_MS, delay: Math.min(index, 5) * STEP_MS, easing: 'ease-out', fill: 'backwards' }
        );
      },
      // Un poco antes de verse, para que no parpadee
      { rootMargin: '0px 0px 32px 0px' }
    );
    observer.observe(element);
    const finish = () => animation?.finish();
    element.addEventListener('focusin', finish);
    return () => {
      observer.disconnect();
      element.removeEventListener('focusin', finish);
      animation?.cancel();
    };
  }, [index]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
};

export default Reveal;
