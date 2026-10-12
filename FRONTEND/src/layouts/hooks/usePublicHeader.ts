import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useScrollInfo } from '@/states/ScrollContext';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from '@/routes/routes';

export const NAV_LINKS = [
  { name: 'Inicio', path: ROUTES.home },
  { name: 'Noticias', path: ROUTES.news },
  { name: 'Eventos', path: ROUTES.events },
  { name: 'Semilleros', path: ROUTES.seedbeds },
  { name: 'Pensum', path: ROUTES.curriculum },
  { name: 'Sobre el CEIS', path: ROUTES.aboutCeis },
];

/**
 * Lógica del header público: menú móvil, paleta de comandos (Ctrl+K),
 * auto-ocultado al hacer scroll y visibilidad del botón "Panel" por permisos.
 */
export function usePublicHeader() {
  const { user, isAuthenticated, logout, hasAnyPermission } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useBodyScrollLock(mobileOpen);
  useEscapeKey(() => setMobileOpen(false), mobileOpen);

  const { scrollY, direction } = useScrollInfo();
  const isHeaderHidden = !mobileOpen && scrollY > 80 && direction === 'down';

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

  // El acceso al panel solo se ofrece a quien tenga algo que administrar
  const canSeePanel =
    isAuthenticated &&
    (user?.isSuperadmin ||
      hasAnyPermission([
        // Permisos de administración: 'seedbeds.read' y 'documents.read' quedan
        // fuera a propósito porque los tiene cualquier estudiante registrado.
        PERMISSIONS.SEEDBEDS_CREATE,
        PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS,
        PERMISSIONS.DOCUMENTS_UPLOAD,
        PERMISSIONS.USERS_READ,
        PERMISSIONS.ROLES_READ,
        PERMISSIONS.NEWS_CREATE,
        PERMISSIONS.EVENTS_CREATE,
        PERMISSIONS.SETTINGS_READ,
      ]));

  const primaryRole = user?.roles[0]?.name ?? 'Estudiante';

  return {
    user,
    isAuthenticated,
    logout,
    canSeePanel: Boolean(canSeePanel),
    primaryRole,
    mobileOpen,
    setMobileOpen,
    paletteOpen,
    setPaletteOpen,
    isHeaderHidden,
  };
}
