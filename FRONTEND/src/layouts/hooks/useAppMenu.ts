import { useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { ADMIN_ROUTES } from '@/routes/appRoutes';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** NavLink end: coincidencia exacta (p. ej. /admin). */
  end?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

/**
 * Menú lateral derivado de la tabla de rutas (routes/appRoutes.tsx): solo
 * aparecen las entradas con metadata `menu` cuyo permiso tiene el usuario.
 * El orden de las secciones es el de aparición en ADMIN_ROUTES.
 *
 * Recordatorio: esto solo decide qué se pinta en el menú; las rutas se
 * protegen aparte con ProtectedRoute y el backend valida cada endpoint.
 */
export function useAppMenu() {
  const { hasPermission, hasAnyPermission } = usePermissions();
  const { pathname } = useLocation();

  const sections: NavSection[] = [];
  for (const route of ADMIN_ROUTES) {
    if (!route.menu) continue;
    if (route.permission && !hasPermission(route.permission)) continue;
    if (route.anyPermission && !hasAnyPermission(route.anyPermission)) continue;

    let section = sections.find((s) => s.title === route.menu!.section);
    if (!section) {
      section = { title: route.menu.section, items: [] };
      sections.push(section);
    }
    section.items.push({
      label: route.menu.label,
      to: route.path,
      icon: route.menu.icon,
      end: route.menu.end,
    });
  }

  // El título del topbar es el item del menú cuyo `to` sea el prefijo más
  // largo del pathname actual (cubre subrutas como /admin/semilleros/nuevo).
  let currentTitle = 'Panel administrativo';
  let longest = 0;
  for (const route of ADMIN_ROUTES) {
    if (!route.menu) continue;
    const matches = pathname === route.path || pathname.startsWith(`${route.path}/`);
    if (matches && route.path.length > longest) {
      longest = route.path.length;
      currentTitle = route.menu.label;
    }
  }

  return { sections, currentTitle };
}
