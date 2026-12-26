import { useEffect, useEffectEvent } from 'react';
import { createLayerStack } from '@/helpers/layerStack';

const layers = createLayerStack<() => void>();
let listening = false;

function listen() {
  if (listening) return;
  listening = true;
  // Un solo oyente: así cerrar una capa no deja que la de abajo reciba la misma pulsación
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') layers.top()?.();
  });
}

/**
 * Escape mientras `active` sea true. Si hay varias capas abiertas solo responde la última:
 * un modal que no se puede descartar pasa igualmente su capa para que no se cierre la de abajo.
 */
export function useEscapeKey(handler: () => void, active: boolean = true): void {
  const onEscape = useEffectEvent(() => handler());

  useEffect(() => {
    if (!active) return;
    listen();
    return layers.push(() => onEscape());
  }, [active]);
}

export default useEscapeKey;
