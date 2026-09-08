import { useState, useEffect } from 'react';

export interface ScrollInfo {
  scrollY: number;
  scrollX: number;
  direction: 'up' | 'down' | null;
  progress: number; // 0 a 100%
}

function calculateProgress(currentY: number): number {
  if (typeof window === 'undefined') return 0;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollableHeight <= 0) return 0;
  return Math.min(100, Math.max(0, (currentY / scrollableHeight) * 100));
}

/**
 * Hook unificado para el seguimiento de scroll en la ventana.
 * Utiliza `requestAnimationFrame` para evitar saturación de re-renders
 * y calcula dirección de scroll, posición y porcentaje de lectura.
 */
export function useWindowScroll(directionThreshold: number = 8): ScrollInfo {
  const [scrollInfo, setScrollInfo] = useState<ScrollInfo>(() => {
    if (typeof window === 'undefined') {
      return { scrollY: 0, scrollX: 0, direction: null, progress: 0 };
    }
    const initialY = window.scrollY;
    return {
      scrollY: initialY,
      scrollX: window.scrollX,
      direction: null,
      progress: calculateProgress(initialY),
    };
  });

  useEffect(() => {
    let prevY = window.scrollY;
    let currentDirection: 'up' | 'down' | null = null;
    let rafId: number | null = null;

    const update = () => {
      const currentY = window.scrollY;
      const currentX = window.scrollX;
      const deltaY = currentY - prevY;

      if (Math.abs(deltaY) >= directionThreshold) {
        currentDirection = deltaY > 0 ? 'down' : 'up';
        prevY = currentY;
      }

      setScrollInfo({
        scrollY: currentY,
        scrollX: currentX,
        direction: currentDirection,
        progress: calculateProgress(currentY),
      });

      rafId = null;
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [directionThreshold]);

  return scrollInfo;
}

export default useWindowScroll;
