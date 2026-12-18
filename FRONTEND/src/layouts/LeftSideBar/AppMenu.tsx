import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, LogOut } from 'lucide-react';
import BranchedMenu, { type BranchedMenuItem } from '@/components/reactbits/BranchedMenu/BranchedMenu';
import { cn } from '@/helpers/utils';
import { useLogout } from '@/hooks/useLogout';
import { useTheme } from '@/hooks/useTheme';
import { useAppMenu } from '@/layouts/hooks/useAppMenu';
import { ROUTES } from '@/routes/routes';

const footerLinkClass = cn(
  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-fg-muted transition-colors cursor-pointer',
  'hover:bg-surface-3 hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary'
);

/** Menú del panel en ramas (React Bits · BranchedMenu), filtrado por permisos. */
export const AppMenu: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { sections } = useAppMenu();
  const logout = useLogout();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  // Una sección con un solo destino (Inicio) es una hoja; las demás se despliegan
  const items = useMemo<BranchedMenuItem[]>(
    () =>
      sections.map((section) =>
        section.items.length === 1 && section.items[0].end
          ? { label: section.items[0].label, value: section.items[0].to, href: section.items[0].to }
          : {
              label: section.title,
              children: section.items.map((item) => ({
                value: item.to,
                label: item.label,
                href: item.to,
                icon: <item.icon className="h-4 w-4" />,
              })),
            }
      ),
    [sections]
  );

  // Activo = el destino más específico que contiene la ruta actual (cubre /admin/semilleros/nuevo)
  const active = useMemo(() => {
    let best = '';
    for (const section of sections) {
      for (const item of section.items) {
        const matches = item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
        if (matches && item.to.length > best.length) best = item.to;
      }
    }
    return best;
  }, [sections, pathname]);

  const activeSection = items.findIndex((it) => it.children?.some((kid) => kid.value === active));

  return (
    <>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <BranchedMenu
          items={items}
          active={active}
          defaultOpen={activeSection >= 0 ? activeSection : -1}
          onSelect={(value) => {
            navigate(value);
            onNavigate?.();
          }}
          ariaLabel="Panel"
          color="var(--fg)"
          // El teal de marca no llega a 4.5:1 como texto: azul oscuro en claro, menta en oscuro
          accentColor={resolvedTheme === 'dark' ? 'var(--color-ceis-secondary)' : 'var(--color-ceis-dark)'}
          lineColor="var(--border-strong)"
          width={232}
          rowHeight={34}
          indent={36}
          trunk={12}
          fontSize={14}
        />
      </div>

      <div className="space-y-0.5 border-t border-border p-3">
        <Link to={ROUTES.home} className={footerLinkClass} onClick={onNavigate}>
          <Home className="h-4 w-4" />
          Ver sitio público
        </Link>
        <button type="button" onClick={logout} className={cn(footerLinkClass, 'hover:bg-rose-500/10 hover:text-rose-600')}>
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </div>
    </>
  );
};
