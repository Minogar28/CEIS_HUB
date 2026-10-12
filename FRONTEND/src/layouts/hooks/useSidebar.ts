import { useCallback, useState } from 'react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';

/** Estado del drawer lateral en móvil: abierto/cerrado + scroll lock + Escape. */
export function useSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useBodyScrollLock(isOpen);
  useEscapeKey(close, isOpen);

  return { isOpen, open, close };
}
