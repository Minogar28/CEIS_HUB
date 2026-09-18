import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronLeft,
  FileText,
  FlaskConical,
  GraduationCap,
  Home,
  Inbox,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SkipToContent } from '@/components/ui/SkipToContent';
import { PERMISSIONS } from '@/lib/permissions';
import { ROUTES } from '@/routes/routes';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  /** Permiso mínimo para ver la entrada en el menú. */
  permission?: string;
  /** Alternativa: basta con tener alguno de estos permisos (mismo nombre que ProtectedRoute). */
  anyPermission?: string[];
  end?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const SECTIONS: NavSection[] = [
  {
    title: 'General',
    items: [
      { label: 'Inicio', to: ROUTES.adminDashboard, icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ],
  },
  {
    title: 'Investigación',
    items: [
      {
        label: 'Semilleros',
        to: ROUTES.adminSeedbeds,
        icon: <FlaskConical className="w-4 h-4" />,
        permission: PERMISSIONS.SEEDBEDS_READ,
        end: true,
      },
      {
        label: 'Postulaciones',
        to: ROUTES.adminApplications,
        icon: <Inbox className="w-4 h-4" />,
        // Acceso global o tutor viendo solo las de su propio semillero
        anyPermission: [PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS, PERMISSIONS.SEEDBEDS_MANAGE_OWN],
      },
    ],
  },
  {
    title: 'Documentos',
    items: [
      {
        label: 'Gestión documental',
        to: ROUTES.adminDocuments,
        icon: <FileText className="w-4 h-4" />,
        permission: PERMISSIONS.DOCUMENTS_READ,
      },
    ],
  },
  {
    title: 'Institucional',
    items: [
      {
        label: 'Mesa Directiva',
        to: ROUTES.adminCeisBoard,
        icon: <Landmark className="w-4 h-4" />,
        permission: PERMISSIONS.CEIS_MEMBERS_READ,
      },
    ],
  },
  {
    title: 'Seguridad',
    items: [
      {
        label: 'Usuarios',
        to: ROUTES.adminUsers,
        icon: <Users className="w-4 h-4" />,
        permission: PERMISSIONS.USERS_READ,
      },
      {
        label: 'Roles y permisos',
        to: ROUTES.adminRoles,
        icon: <ShieldCheck className="w-4 h-4" />,
        permission: PERMISSIONS.ROLES_READ,
      },
    ],
  },
  {
    title: 'Sistema',
    items: [
      {
        label: 'Configuración',
        to: ROUTES.adminSettings,
        icon: <Settings className="w-4 h-4" />,
        permission: PERMISSIONS.SETTINGS_READ,
      },
    ],
  },
];

/** Título legible de la ruta actual, para la barra superior. */
function useCurrentSectionTitle(): string {
  const { pathname } = useLocation();
  for (const section of SECTIONS) {
    for (const item of section.items) {
      if (item.end ? pathname === item.to : pathname.startsWith(item.to)) return item.label;
    }
  }
  if (pathname.startsWith(ROUTES.adminSeedbeds)) return 'Semilleros';
  return 'Panel administrativo';
}

export const DashboardLayout: React.FC = () => {
  const { user, logout, hasPermission, hasAnyPermission } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const title = useCurrentSectionTitle();

  useBodyScrollLock(sidebarOpen);
  useEscapeKey(() => setSidebarOpen(false), sidebarOpen);

  // El menú solo muestra lo que el usuario puede abrir; las rutas se protegen aparte
  const visibleSections = SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        (!item.permission || hasPermission(item.permission)) &&
        (!item.anyPermission || hasAnyPermission(item.anyPermission))
    ),
  })).filter((section) => section.items.length > 0);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
      isActive
        ? 'bg-ceis-primary/10 text-ceis-primary font-semibold'
        : 'text-fg-muted hover:text-fg hover:bg-surface-3'
    );

  const sidebar = (
    <>
      <Link
        to={ROUTES.home}
        className="flex items-center gap-2.5 px-2 py-1 mb-6"
        onClick={() => setSidebarOpen(false)}
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#1c8793] to-[#4677ea] flex items-center justify-center text-white shadow-md">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div className="leading-tight">
          <span className="block font-bold text-sm text-fg">CEIS HUB</span>
          <span className="block text-[10px] text-fg-muted uppercase tracking-wider">Panel</span>
        </div>
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto">
        {visibleSections.map((section) => (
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
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.icon}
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

  return (
    <div className="min-h-screen bg-surface-2 text-fg flex">
      <SkipToContent />
      {/* Sidebar de escritorio */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-surface border-r border-border p-4 sticky top-0 h-screen">
        {sidebar}
      </aside>

      {/* Sidebar móvil */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-100 flex">
          <div
            className="absolute inset-0 bg-overlay backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] flex flex-col bg-surface border-r border-border p-4 h-full">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Cerrar menú"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-fg-subtle hover:bg-surface-3 hover:text-fg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Barra superior */}
        <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-border">
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Abrir menú"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-fg-muted hover:bg-surface-3 hover:text-fg cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-fg truncate">{title}</h1>
                <p className="text-[11px] text-fg-muted truncate">
                  Consejo Estudiantil de Ingeniería de Sistemas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              {user && (
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-fg">{user.name}</span>
                  <span className="text-[10px] text-fg-muted uppercase tracking-wider">
                    {user.isSuperadmin ? 'Superadministrador' : (user.roles[0]?.name ?? 'Sin rol')}
                  </span>
                </div>
              )}
              <div className="w-9 h-9 rounded-xl bg-ceis-primary/10 border border-ceis-primary/30 flex items-center justify-center text-ceis-primary text-xs font-bold">
                {user?.name.slice(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

/** Encabezado reutilizable de cada página del panel. */
export const PageHeader: React.FC<{
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  backTo?: string;
}> = ({ title, description, actions, backTo }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div className="min-w-0">
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-ceis-primary mb-1.5 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Volver
        </Link>
      )}
      <h2 className="text-xl font-bold text-fg tracking-tight">{title}</h2>
      {description && <p className="text-sm text-fg-muted mt-1">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export default DashboardLayout;
