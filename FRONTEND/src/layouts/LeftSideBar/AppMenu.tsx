import { Link, NavLink } from 'react-router-dom';
import { Home, LogOut } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { useAuth } from '@/hooks/useAuth';
import { useAppMenu } from '@/layouts/hooks/useAppMenu';
import { ROUTES } from '@/routes/routes';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
    isActive
      ? 'bg-ceis-primary/10 text-ceis-primary font-semibold'
      : 'text-fg-muted hover:text-fg hover:bg-surface-3'
  );

/** Árbol de navegación filtrado por permisos + acciones de pie del menú. */
export const AppMenu: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { sections } = useAppMenu();
  const { logout } = useAuth();

  return (
    <>
      <nav className="flex-1 space-y-5 overflow-y-auto">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-fg-subtle">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={navLinkClass}
                  onClick={onNavigate}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="pt-4 mt-4 border-t border-border space-y-0.5">
        <Link to={ROUTES.home} className={navLinkClass({ isActive: false })}>
          <Home className="w-4 h-4" />
          Ver sitio público
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-fg-muted hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </div>
    </>
  );
};
