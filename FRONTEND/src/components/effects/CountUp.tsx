import React, { useEffect, useRef, useState } from 'react';

const format = new Intl.NumberFormat('es-CO');
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Contador que sube hasta `value` al aparecer (en la línea de CountUp de React Bits,
 * sin la dependencia `motion`). El lector de pantalla solo oye el valor final.
 */
export const CountUp: React.FC<{ value: number; duration?: number; className?: string }> = ({ value, duration = 1100, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(() => (reduced() ? value : 0));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) return;
    let raf = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        const eased = 1 - (1 - t) ** 4;
        setShown(Math.round(value * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{format.format(reduced() ? value : shown)}</span>
      <span className="sr-only">{format.format(value)}</span>
    </span>
  );
};

export default CountUp;
