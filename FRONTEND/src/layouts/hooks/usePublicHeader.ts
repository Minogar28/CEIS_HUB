import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useScrollInfo } from '@/states/ScrollContext';

// La lista vive en routes/publicNav: la comparte con la paleta de comandos
import { buildNavGroups, canSeePage } from '@/routes/publicNav';
export type { NavGroup } from '@/routes/publicNav';

/**
 * Lógica del header público: menú de tarjetas, paleta de comandos (Ctrl+K),
 * y auto-ocultado al hacer scroll. El acceso al panel está en el menú de la cuenta.
 */
export function usePublicHeader() {
  const { user, isAuthenticated, hasPermission } = useAuth();
  // Las páginas atadas a un permiso (simulador de notas) se ocultan a quien no lo tiene
  const navGroups = useMemo(() => buildNavGroups((page) => canSeePage(page, isAuthenticated, hasPermission)), [isAuthenticated, hasPermission]);
  /** Grupo desplegado; 'all' es el botón de menú, sin destacar ninguno. */
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [locksScroll, setLocksScroll] = useState(false);
  const menuOpen = openGroup !== null;
  const closeMenu = () => setOpenGroup(null);
  const toggleMenu = (group: string) => {
    // En escritorio el menú es una franja: bloquear el scroll haría saltar la página
    setLocksScroll(window.matchMedia('(max-width: 1023px)').matches);
    setOpenGroup((current) => (current === group || (group === 'all' && current) ? null : group));
  };
  const [paletteOpen, setPaletteOpen] = useState(false);

  useBodyScrollLock(menuOpen && locksScroll);
  useEscapeKey(closeMenu, menuOpen);

  const { scrollY, direction } = useScrollInfo();
  const isHeaderHidden = !menuOpen && scrollY > 80 && direction === 'down';

  // Ctrl+K / Cmd+K abre la paleta de comandos, salvo que el usuario ya esté
  // escribiendo en otro campo (input/textarea/select/contenteditable) — ahí
  // solo se permite si la paleta ya está abierta, para poder cerrarla con el
  // mismo atajo mientras se escribe la búsqueda.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) return;

      const target = e.target as HTMLElement | null;
      const isTypingContext =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTypingContext && !paletteOpen) return;

      e.preventDefault();
      setPaletteOpen((prev) => !prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paletteOpen]);


  return {
    user,
    isAuthenticated,
    navGroups,
    openGroup,
    menuOpen,
    toggleMenu,
    closeMenu,
    paletteOpen,
    setPaletteOpen,
    isHeaderHidden,
  };
}
