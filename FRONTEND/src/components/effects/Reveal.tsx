import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/helpers/utils';

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Aparece al entrar en pantalla, con un retraso por posición para escalonar listas.
 * Sin JavaScript o con movimiento reducido, el contenido se ve desde el principio.
 */
export const Reveal: React.FC<{
  index?: number;
  as?: 'div' | 'li';
  className?: string;
  children: React.ReactNode;
}> = ({ index = 0, as: Tag = 'div', className, children }) => {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [shown, setShown] = useState(reduced);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <Tag
      ref={ref}
      className={cn(
        'transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        shown ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
        className
      )}
      style={{ transitionDelay: shown ? `${Math.min(index, 6) * 80}ms` : '0ms' }}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
