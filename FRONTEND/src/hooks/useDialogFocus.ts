import { useEffect, useRef, useState, type RefObject } from 'react';
import { createLayerStack } from '@/helpers/layerStack';
import { nextTrapIndex } from '@/helpers/focusTrap';

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]';
const FIELDS = 'input:not([type="hidden"]):not([type="file"]), select, textarea';

const dialogs = createLayerStack<HTMLElement>();

const focusable = (root: HTMLElement, selector = FOCUSABLE) =>
  [...root.querySelectorAll<HTMLElement>(selector)].filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);

function trapTab(event: KeyboardEvent) {
  const dialog = dialogs.top();
  if (event.key !== 'Tab' || !dialog) return;
  const items = focusable(dialog);
  const next = nextTrapIndex(items.length, items.indexOf(document.activeElement as HTMLElement), event.shiftKey);
  event.preventDefault();
  (items[next] ?? dialog).focus();
}

let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener('keydown', trapTab);
}

const activeElement = () => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null));

/**
 * Foco de un diálogo modal: entra al abrir (en `[data-autofocus]`, el primer campo o el propio
 * diálogo, para leer desde el principio), Tab no sale y al cerrar vuelve a quien lo abrió.
 */
export function useDialogFocus(ref: RefObject<HTMLElement | null>, open: boolean): void {
  // Quién tenía el foco antes de abrir: se lee al renderizar, antes de que un autoFocus lo mueva
  const [opener, setOpener] = useState<HTMLElement | null>(() => (open ? activeElement() : null));
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpener(activeElement());
  }
  const openerRef = useRef(opener);
  useEffect(() => {
    openerRef.current = opener;
  }, [opener]);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    listen();
    const remove = dialogs.push(dialog);
    // Si quien lo abrió ya no está (un diálogo que reemplaza a otro), vale el foco actual
    const returnTo = openerRef.current?.isConnected ? openerRef.current : activeElement();

    const initial =
      dialog.querySelector<HTMLElement>('[data-autofocus]') ??
      (dialog.contains(document.activeElement) ? activeElement() : focusable(dialog, FIELDS)[0]) ??
      dialog;
    initial.focus({ preventScroll: true });

    return () => {
      remove();
      const current = document.activeElement;
      // No se roba el foco si la persona ya está en otra parte
      if (current && current !== document.body && !dialog.contains(current) && current.isConnected) return;
      const target = returnTo?.isConnected && returnTo !== document.body ? returnTo : document.getElementById('main-content');
      target?.focus({ preventScroll: true });
    };
  }, [ref, open]);
}
