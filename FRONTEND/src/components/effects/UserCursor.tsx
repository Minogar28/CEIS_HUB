import React, { useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import './UserCursor.css';

const FINE_POINTER = '(pointer: fine)';
const TEXT_FIELD =
  'input:not([type="checkbox"],[type="radio"],[type="range"],[type="button"],[type="submit"]), textarea, select, [contenteditable="true"]';
const CLICKABLE = 'a[href], button:not(:disabled), [role="button"], [role="tab"], [role="switch"], label[for], summary';

/**
 * Cursor con el nombre de quien navega, como en las herramientas colaborativas. Inspirado en
 * "User Cursor" de React Bits Pro (su código no es público).
 *
 * Solo con ratón; en pantallas táctiles no existe. Se mueve escribiendo `transform` directamente,
 * sin estado de React, así que no provoca renders. Sobre campos de texto se oculta y vuelve el
 * cursor de texto del sistema; sobre enlaces y botones crece para indicar que se puede hacer clic.
 */
export const UserCursor: React.FC = () => {
  const { user } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const label = user ? user.name.split(' ')[0] : 'Tú';

  useEffect(() => {
    const cursor = ref.current;
    if (!cursor || !window.matchMedia(FINE_POINTER).matches) return;
    document.documentElement.classList.add('has-user-cursor');

    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      const target = event.target as Element | null;
      cursor.dataset.visible = 'true';
      cursor.dataset.mode = target?.closest(TEXT_FIELD) ? 'text' : target?.closest(CLICKABLE) ? 'link' : 'default';
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          cursor.style.transform = `translate3d(${x - 3}px, ${y - 2}px, 0)`;
        });
      }
    };
    const hide = () => (cursor.dataset.visible = 'false');
    const press = () => (cursor.dataset.pressed = 'true');
    const release = () => (cursor.dataset.pressed = 'false');

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('has-user-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return (
    <div ref={ref} className="user-cursor" aria-hidden data-visible="false" data-mode="default">
      <svg className="user-cursor__arrow" viewBox="0 0 20 20">
        <path d="M3 2 L17 9.5 L10.5 11 L7.5 17.5 Z" fill="currentColor" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="user-cursor__tag">{label}</span>
    </div>
  );
};

export default UserCursor;
