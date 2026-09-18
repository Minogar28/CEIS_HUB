import { useEffect } from 'react';

/**
 * Escucha la tecla Escape a nivel de documento mientras `active` sea true.
 */
export function useEscapeKey(handler: () => void, active: boolean = true): void {
  useEffect(() => {
    if (!active) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handler();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [handler, active]);
}

export default useEscapeKey;
