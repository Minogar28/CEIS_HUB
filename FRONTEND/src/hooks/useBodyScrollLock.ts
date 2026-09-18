import { useEffect } from 'react';

let lockCount = 0;
let previousOverflow = '';

/**
 * Bloquea el scroll del elemento <body> mientras `active` sea true.
 * Utiliza un contador global `lockCount` para manejar modales o cajones anidados
 * sin restaurar el scroll prematuramente.
 */
export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;

    if (lockCount === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    lockCount++;

    return () => {
      lockCount--;
      if (lockCount === 0) {
        document.body.style.overflow = previousOverflow;
      }
    };
  }, [active]);
}

export default useBodyScrollLock;
