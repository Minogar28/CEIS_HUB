import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  ExternalLink,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { PERMISSIONS } from '@/lib/permissions';
import { ROUTES } from '@/routes/routes';

const NAV_LINKS = [
  { name: 'Inicio', path: ROUTES.home },
  { name: 'Noticias', path: ROUTES.news },
  { name: 'Eventos', path: ROUTES.events },
  { name: 'Semilleros', path: ROUTES.seedbeds },
  { name: 'Pensum', path: ROUTES.curriculum },
  { name: 'Sobre el CEIS', path: ROUTES.aboutCeis },
];

export const PublicLayout: React.FC = () => {
  const { user, isAuthenticated, logout, hasAnyPermission } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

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

  return (
    <div className="min-h-screen flex flex-col bg-surface-2 text-fg">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to={ROUTES.home} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#1c8793] to-[#4677ea] flex items-center justify-center text-white shadow-md shadow-[#1c8793]/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-[#0f4c81] to-[#1c8793] dark:from-[#32c5af] dark:to-[#4677ea] bg-clip-text text-transparent">
                CEIS HUB
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-fg-muted tracking-wider uppercase -mt-1">
                Ingeniería de Sistemas · UdeC
              </span>
            </div>
          </Link>

          {/* Nav Links Desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-ceis-primary/10 text-ceis-primary font-semibold'
                      : 'text-fg-muted hover:text-fg hover:bg-surface-3'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Acciones */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                {canSeePanel && (
                  <Link to={ROUTES.adminDashboard} className="hidden sm:block">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<LayoutDashboard className="w-3.5 h-3.5" />}
                    >
                      Panel
                    </Button>
                  </Link>
                )}
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-xs font-bold text-fg">{user.name}</span>
                  <span className="text-[10px] text-fg-muted uppercase tracking-wider">
                    {primaryRole}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-xl bg-ceis-primary/10 border border-ceis-primary/30 flex items-center justify-center text-ceis-primary">
                  <UserIcon className="w-4 h-4" />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  title="Cerrar Sesión"
                  className="text-fg-muted hover:text-rose-600 p-2"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to={ROUTES.login}>
                  <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link to={ROUTES.register}>
                  <Button variant="primary" size="sm" leftIcon={<LogIn className="w-3.5 h-3.5" />}>
                    <span className="hidden sm:inline">Registro Estudiante</span>
                    <span className="sm:hidden">Registro</span>
                  </Button>
                </Link>
              </div>
            )}

            {/* Toggle del menú móvil */}
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label="Abrir menú de navegación"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-fg-muted hover:bg-surface-3 hover:text-fg transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navegación móvil */}
        {mobileOpen && (
          <nav className="lg:hidden border-t border-border bg-surface px-4 py-3 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === link.path
                    ? 'bg-ceis-primary/10 text-ceis-primary font-semibold'
                    : 'text-fg-muted hover:text-fg hover:bg-surface-3'
                }`}
              >
                {link.name}
              </Link>
            ))}
            {canSeePanel && (
              <Link
                to={ROUTES.adminDashboard}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ceis-primary hover:bg-ceis-primary/10"
              >
                <LayoutDashboard className="w-4 h-4" />
                Panel administrativo
              </Link>
            )}
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer Institucional */}
      <footer className="bg-slate-900 text-white border-t border-slate-800 pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-800">
            {/* Columna 1: Identidad */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#32c5af] to-[#4677ea] flex items-center justify-center text-white">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="font-bold text-lg text-white">CEIS HUB</span>
              </div>
              <p className="text-slate-400 text-sm max-w-md">
                Plataforma oficial del Consejo Estudiantil de Ingeniería de Sistemas de la Universidad de
                Cartagena. Uniendo la comunidad académica, proyectos, eventos y recursos de estudio.
              </p>
              <div className="text-xs text-slate-400">
                <p className="font-medium text-slate-300">Campus Piedra de Bolívar</p>
                <p>Facultad de Ingeniería · Universidad de Cartagena</p>
              </div>
            </div>

            {/* Columna 2: Enlaces Rápidos */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Navegación</h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                <li>
                  <Link to={ROUTES.news} className="hover:text-[#32c5af] transition-colors">
                    Noticias y Comunicados
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.events} className="hover:text-[#32c5af] transition-colors">
                    Calendario de Eventos
                  </Link>
                </li>
                <li>
                  <Link
                    to={ROUTES.seedbeds}
                    className="inline-flex items-center gap-1 hover:text-[#32c5af] transition-colors"
                  >
                    <FlaskConical className="w-3 h-3" /> Semilleros de Investigación
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.curriculum} className="hover:text-[#32c5af] transition-colors">
                    Pensum Interactivo
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.aboutCeis} className="hover:text-[#32c5af] transition-colors">
                    Sobre la Mesa Directiva
                  </Link>
                </li>
              </ul>
            </div>

            {/* Columna 3: Enlaces Institucionales */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Enlaces UdeC</h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                <li>
                  <a
                    href="https://www.unicartagena.edu.co"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#32c5af] transition-colors"
                  >
                    Portal Universidad <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://sia.unicartagena.edu.co"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#32c5af] transition-colors"
                  >
                    Plataforma SIA <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://aulavirtual.unicartagena.edu.co"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#32c5af] transition-colors"
                  >
                    Campus Virtual <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright Oficial */}
          <div className="text-center">
            <p className="text-xs text-slate-400 font-medium tracking-wide">
              © 2026 CEIS — Consejo Estudiantil de Ingeniería de Sistemas | Universidad de Cartagena
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
