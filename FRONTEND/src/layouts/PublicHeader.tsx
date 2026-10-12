import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { cn } from '@/helpers/utils';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { CommandPalette } from '@/components/CommandPalette';
import { ROUTES } from '@/routes/routes';
import { NAV_LINKS, usePublicHeader } from '@/layouts/hooks/usePublicHeader';

/** Barra de navegación del sitio público (auto-oculta al hacer scroll). */
export const PublicHeader: React.FC = () => {
  const location = useLocation();
  const {
    user,
    isAuthenticated,
    logout,
    canSeePanel,
    primaryRole,
    mobileOpen,
    setMobileOpen,
    paletteOpen,
    setPaletteOpen,
    isHeaderHidden,
  } = usePublicHeader();

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-border shadow-xs transition-transform duration-300',
          isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to={ROUTES.home} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-ceis-primary to-ceis-accent flex items-center justify-center text-white shadow-md shadow-ceis-primary/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-ceis-dark to-ceis-primary dark:from-ceis-secondary dark:to-ceis-accent bg-clip-text text-transparent">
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
            {/* Buscador global Ctrl+K */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Buscar en CEIS HUB (Ctrl+K)"
              className="hidden md:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-surface-3 border border-border text-xs text-fg-muted hover:text-fg hover:border-ceis-primary/40 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-fg-subtle" />
              <span className="hidden xl:inline">Buscar...</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-surface border border-border text-fg-subtle">
                ⌘K
              </kbd>
            </button>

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

      {/* Paleta de comandos global (Ctrl+K) */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
};

export default PublicHeader;
