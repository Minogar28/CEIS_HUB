/**
 * Texto que se "descifra": cada letra muestra ruido y se asienta en su carácter, de izquierda a
 * derecha. Sigue la API de HyperText de DuskUI (https://duskui.com), con implementación propia:
 * - El texto real va en una copia `sr-only`; las letras animadas son `aria-hidden`.
 * - Cada letra ocupa una celda de ancho fijo, así el ruido no mueve la línea.
 * - El ruido se pinta a ~20 fps escribiendo directo en el DOM: no hay un render de React por fotograma.
 * - Con movimiento reducido no hay ruido: el texto aparece tal cual.
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

const DEFAULT_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const FRAME_MS = 50;

type Trigger = 'hover' | 'inView' | 'mount';

export interface HyperTextProps {
  children: string;
  as?: React.ElementType;
  /** Qué inicia el efecto. */
  trigger?: Trigger;
  /** Con `inView` o `mount`, vuelve a descifrarse al pasar el cursor. */
  replayOnHover?: boolean;
  /** Milisegundos hasta que se asienta la última letra. */
  duration?: number;
  /** Espera antes de empezar, en ms. */
  delay?: number;
  /** Caracteres del ruido. */
  characters?: string;
  /** Con `inView`, solo la primera vez que entra en pantalla. */
  once?: boolean;
  /** Semilla del ruido, para que dos renders iguales se vean iguales. */
  seed?: number;
  className?: string;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const HyperText: React.FC<HyperTextProps> = ({
  children,
  as: Tag = 'span',
  trigger = 'hover',
  replayOnHover = false,
  duration = 800,
  delay = 0,
  characters = DEFAULT_CHARACTERS,
  once = true,
  seed = 1,
  className,
}) => {
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLElement>(null);
  const cellsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const frameRef = useRef(0);
  const timerRef = useRef(0);
  const runningRef = useRef(false);
  // Palabras con el índice de su primera letra: cada palabra va junta para que no se parta de línea
  const words = children.split(/(\s+)/).reduce<{ text: string; from: number }[]>(
    (acc, text) => [...acc, { text, from: acc.length ? acc[acc.length - 1].from + Array.from(acc[acc.length - 1].text).length : 0 }],
    []
  );

  const settle = useCallback(() => {
    const chars = Array.from(children);
    cellsRef.current.forEach((cell, i) => {
      if (cell) cell.textContent = chars[i];
    });
    runningRef.current = false;
  }, [children]);

  const play = useCallback(() => {
    if (reduced || runningRef.current) return;
    runningRef.current = true;
    const rand = mulberry32(seed);
    const chars = Array.from(children);
    // Solo se descifran las letras visibles; los espacios quedan quietos
    const order = chars.map((c, i) => (c.trim() ? i : -1)).filter((i) => i >= 0);
    const revealAt = new Map(order.map((index, n) => [index, ((n + 1) / order.length) * duration]));
    let start = 0;
    let last = 0;

    const frame = (now: number) => {
      if (!start) start = now;
      const elapsed = now - start;
      if (now - last >= FRAME_MS) {
        last = now;
        cellsRef.current.forEach((cell, i) => {
          const at = revealAt.get(i);
          if (!cell || at === undefined) return;
          cell.textContent = elapsed >= at ? chars[i] : characters[Math.floor(rand() * characters.length)];
        });
      }
      if (elapsed < duration) frameRef.current = requestAnimationFrame(frame);
      else settle();
    };

    timerRef.current = window.setTimeout(() => {
      frameRef.current = requestAnimationFrame(frame);
    }, delay);
  }, [reduced, seed, children, duration, delay, characters, settle]);

  // Al desmontar o cambiar el texto: cortar lo que esté en marcha y dejar el texto real
  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      window.clearTimeout(timerRef.current);
      runningRef.current = false;
    },
    [children]
  );

  useEffect(() => {
    if (trigger === 'mount') play();
  }, [trigger, play]);

  useEffect(() => {
    if (trigger !== 'inView' || !rootRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        play();
        if (once) observer.disconnect();
      },
      { threshold: 0.4 }
    );
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [trigger, once, play]);

  const onHover = trigger === 'hover' || replayOnHover ? play : undefined;

  return (
    <Tag ref={rootRef} className={className} onMouseEnter={onHover}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {words.map(({ text, from }) =>
          text.trim() ? (
            <span key={from} className="inline-block whitespace-nowrap">
              {Array.from(text).map((letter, j) => (
                <span
                  key={j}
                  ref={(el) => {
                    cellsRef.current[from + j] = el;
                  }}
                  className="inline-block w-[1ch] text-center"
                >
                  {letter}
                </span>
              ))}
            </span>
          ) : (
            <React.Fragment key={from}>{text}</React.Fragment>
          )
        )}
      </span>
    </Tag>
  );
};

export default HyperText;
