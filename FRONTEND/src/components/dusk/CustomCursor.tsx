import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type SpringOptions } from 'motion/react';
import { cn } from '@/helpers/utils';
import './CustomCursor.css';

/**
 * Cursor propio estilo DuskUI «Custom Cursor»: un punto pegado al puntero y un anillo que lo sigue
 * con un resorte. El anillo crece sobre enlaces y botones y muestra etiquetas cortas
 * (data-cursor-label="Ver"). Data attributes en el contenido:
 *   - data-cursor="hover": agranda el anillo sobre algo que no es clicable.
 *   - data-cursor-label="…": rellena el anillo y muestra el texto.
 *   - data-cursor="native": ahí vuelve el cursor del sistema.
 *
 * El movimiento va por motion values: mover el ratón no provoca renders. Solo con ratón (en táctil
 * y lápiz no se dibuja nada) y se desactiva con prefers-reduced-motion. Los campos de texto
 * conservan su cursor de texto.
 */

const CLICKABLE =
  'a[href], button:not(:disabled), [role="button"], [role="tab"], [role="switch"], [role="menuitem"], [role="option"], [role="checkbox"], [role="radio"], label, summary, select, [data-cursor="hover"]';
const NATIVE =
  'input:not([type="checkbox"],[type="radio"],[type="range"],[type="button"],[type="submit"],[type="reset"]), textarea, [contenteditable=""], [contenteditable="true"], [data-cursor="native"]';

type CursorState = 'hidden' | 'default' | 'hover' | 'label' | 'native';

export interface CustomCursorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Solo dentro de este elemento (envuelve a children) o en toda la página. */
  scope?: 'container' | 'page';
  ringSize?: number;
  hoverSize?: number;
  labelSize?: number;
  dotSize?: number;
  /** Resorte del anillo; el punto va pegado al puntero. */
  spring?: SpringOptions;
  /** Selector extra de elementos que agrandan el anillo. */
  hoverSelector?: string;
}

const DEFAULT_SPRING: SpringOptions = { stiffness: 380, damping: 32, mass: 0.6 };
const SIZE_SPRING: SpringOptions = { stiffness: 420, damping: 30 };
const SCOPE_CLASS = 'custom-cursor-scope';

/** Ratón (puntero fino) y sin movimiento reducido. */
function useFinePointer() {
  const [fine, setFine] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches);
  useEffect(() => {
    const query = window.matchMedia('(pointer: fine)');
    const update = () => setFine(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return fine;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({
  scope = 'container',
  ringSize = 32,
  hoverSize = 56,
  labelSize = 76,
  dotSize = 6,
  spring = DEFAULT_SPRING,
  hoverSelector,
  className,
  children,
  ...rest
}) => {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const enabled = fine && !reduced;

  const containerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, spring);
  const ringY = useSpring(y, spring);
  const sizeTarget = useMotionValue(ringSize);
  const size = useSpring(sizeTarget, SIZE_SPRING);
  const offset = useTransform(size, (s) => -s / 2);

  useEffect(() => {
    if (!enabled) return;
    const layer = layerRef.current;
    const host: HTMLElement | null = scope === 'page' ? document.documentElement : containerRef.current;
    if (!layer || !host) return;

    const clickable = hoverSelector ? `${CLICKABLE}, ${hoverSelector}` : CLICKABLE;
    let current: CursorState = 'hidden';
    let currentLabel = '';
    let first = true;

    const setState = (next: CursorState, label = '') => {
      if (next === current && label === currentLabel) return;
      current = next;
      currentLabel = label;
      layer.dataset.state = next;
      if (labelRef.current) labelRef.current.textContent = label;
      sizeTarget.set(next === 'label' ? labelSize : next === 'hover' ? hoverSize : ringSize);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      // El cursor del sistema se oculta solo cuando el propio ya está activo
      host.classList.add(SCOPE_CLASS);
      x.set(event.clientX);
      y.set(event.clientY);
      if (first) {
        // Primera vez: el anillo aparece en el puntero, sin viajar desde la esquina
        ringX.jump(event.clientX);
        ringY.jump(event.clientY);
        first = false;
      }
      const target = event.target as Element | null;
      if (!target || target.closest(NATIVE)) return setState('native');
      const labelled = target.closest<HTMLElement>('[data-cursor-label]');
      if (labelled?.dataset.cursorLabel) return setState('label', labelled.dataset.cursorLabel);
      setState(target.closest(clickable) ? 'hover' : 'default');
    };
    const leave = () => setState('hidden');
    const press = () => (layer.dataset.pressed = 'true');
    const release = () => (layer.dataset.pressed = 'false');

    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    window.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    return () => {
      host.classList.remove(SCOPE_CLASS);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
    };
  }, [enabled, scope, hoverSelector, ringSize, hoverSize, labelSize, x, y, ringX, ringY, sizeTarget]);

  const layer = enabled ? (
    <div ref={layerRef} aria-hidden data-state="hidden" data-pressed="false" className="custom-cursor group pointer-events-none fixed inset-0 z-[2147483647]">
      <motion.div className="absolute left-0 top-0" style={{ x: ringX, y: ringY }}>
        <motion.div
          className="custom-cursor__ring absolute flex items-center justify-center rounded-full"
          style={{ width: size, height: size, marginLeft: offset, marginTop: offset }}
        >
          <span ref={labelRef} className="custom-cursor__label px-1 text-center text-[11px] font-semibold leading-tight text-white" />
        </motion.div>
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <span
          className="custom-cursor__dot absolute rounded-full"
          style={{ width: dotSize, height: dotSize, marginLeft: -dotSize / 2, marginTop: -dotSize / 2 }}
        />
      </motion.div>
    </div>
  ) : null;

  if (scope === 'page') return layer ? createPortal(layer, document.body) : null;

  return (
    <div ref={containerRef} className={cn('relative', className)} {...rest}>
      {children}
      {layer && createPortal(layer, document.body)}
    </div>
  );
};

export default CustomCursor;
