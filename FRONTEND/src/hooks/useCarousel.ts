import { useCallback, useEffect, useState } from 'react';

export interface UseCarouselOptions {
  /** Número total de diapositivas. */
  count: number;
  /** Milisegundos entre avances automáticos. */
  intervalMs?: number;
  /** Si el autoplay debe intentar arrancar activo (se respeta prefers-reduced-motion). */
  autoPlay?: boolean;
}

export interface UseCarouselResult {
  activeIndex: number;
  /** Intención del usuario: true si el autoplay está activado (vía togglePlay). */
  isPlaying: boolean;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  togglePlay: () => void;
  /** Pausa temporal (hover/foco/pestaña oculta) sin cambiar la intención del usuario. */
  pause: () => void;
  resume: () => void;
}

/**
 * Lógica de un carrusel con autoplay circular. No maneja JSX ni estilos.
 *
 * - El índice avanza de forma circular y se reinicia el temporizador en cada cambio
 *   (manual o automático) para no dejar ciclos cortos.
 * - `pause`/`resume` son para pausas temporales (hover, foco, pestaña oculta) y no
 *   alteran `isPlaying`, que refleja solo si el usuario quiere el autoplay activado.
 * - Si el sistema pide `prefers-reduced-motion: reduce`, el autoplay arranca detenido.
 */
export function useCarousel({
  count,
  intervalMs = 6000,
  autoPlay = true,
}: UseCarouselOptions): UseCarouselResult {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (!autoPlay) return false;
    if (typeof window === 'undefined' || !window.matchMedia) return autoPlay;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isTemporarilyPaused, setIsTemporarilyPaused] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (count <= 0) return;
      setActiveIndex(((index % count) + count) % count);
    },
    [count]
  );

  const next = useCallback(() => {
    setActiveIndex((i) => ((i + 1) % count + count) % count);
  }, [count]);

  const prev = useCallback(() => {
    setActiveIndex((i) => ((i - 1) % count + count) % count);
  }, [count]);

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);
  const pause = useCallback(() => setIsTemporarilyPaused(true), []);
  const resume = useCallback(() => setIsTemporarilyPaused(false), []);

  // Pausa automática cuando la pestaña no está visible.
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTemporarilyPaused(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // activeIndex en las dependencias reinicia el temporizador tras cada cambio manual
  useEffect(() => {
    if (!isPlaying || isTemporarilyPaused || count <= 1) return;

    const id = window.setInterval(next, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, isTemporarilyPaused, intervalMs, activeIndex, count, next]);

  // Las diapositivas pueden llegar después (p. ej. noticias del backend) o disminuir
  const safeIndex = count > 0 ? activeIndex % count : 0;

  return { activeIndex: safeIndex, isPlaying, next, prev, goTo, togglePlay, pause, resume };
}

export default useCarousel;
