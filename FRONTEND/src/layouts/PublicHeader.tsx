import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, LogIn, Menu, Search, X } from 'lucide-react';
import { AccountMenu } from '@/components/account/AccountMenu';
import { BrandMark } from '@/components/ui/BrandMark';
import { cn } from '@/helpers/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { CommandPalette } from '@/components/CommandPalette';
import { ROUTES } from '@/routes/routes';
import { usePublicHeader } from '@/layouts/hooks/usePublicHeader';

/** Píldora: al pasar el cursor el color sube desde abajo en círculo (PillNav). */
const pill = (filled: boolean) =>
  cn(
    'relative isolate inline-flex h-9 cursor-pointer items-center gap-1 overflow-hidden rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors duration-200',
    'before:absolute before:-inset-x-[10%] before:top-full before:-z-10 before:aspect-square before:rounded-full before:bg-ceis-dark before:transition-transform before:duration-200 before:ease-out hover:text-white hover:before:-translate-y-[70%] motion-reduce:before:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary',
    filled ? 'bg-ceis-dark text-white' : 'text-fg'
  );

const CARD_COLORS = ['bg-ceis-dark', 'bg-ceis-primary-deep', 'bg-udec-blue'];
const menuAction =
  'inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-ceis-primary';

/** Barra del sitio público: píldoras que despliegan las secciones en tarjetas. Se oculta al bajar. */
export const PublicHeader: React.FC = () => {
  const { pathname } = useLocation();
  const {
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
  } = usePublicHeader();

  return (
    <>
      {menuOpen && <div className="fixed inset-0 z-40 bg-overlay animate-fade-in" onClick={closeMenu} aria-hidden="true" />}

      <header
        className={cn(
          'sticky top-0 z-50 h-16 transition-transform duration-200',
          isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
        )}
      >
        <div className="border-b border-border bg-surface">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <Link
              to={ROUTES.home}
              onClick={closeMenu}
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary"
            >
              <BrandMark />
            </Link>

            <nav aria-label="Principal" className="hidden items-center gap-1 rounded-full bg-surface-3 p-1 lg:flex">
              <Link to={ROUTES.home} onClick={closeMenu} aria-current={pathname === ROUTES.home ? 'page' : undefined} className={pill(pathname === ROUTES.home)}>
                Inicio
              </Link>
              {navGroups.map((group) => {
                const isOpen = openGroup === group.id;
                const isCurrent = group.links.some((link) => pathname === link.path || pathname.startsWith(`${link.path}/`));
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls="menu-publico"
                    onClick={() => toggleMenu(group.id)}
                    className={pill(isOpen || (isCurrent && !menuOpen))}
                  >
                    {group.name}
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', isOpen && 'rotate-180')} aria-hidden />
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Buscar en CEIS HUB"
                className="hidden h-9 w-44 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 text-sm text-fg-muted transition-colors hover:border-ceis-primary/40 hover:text-fg focus-visible:outline-2 focus-visible:outline-ceis-primary md:inline-flex xl:w-56"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-left">Buscar…</span>
              </button>

              <ThemeToggle />

              {isAuthenticated && user ? (
                // El acceso al panel vive en el menú de la cuenta
                <AccountMenu onOpen={closeMenu} />
              ) : (
                <>
                  <Link to={ROUTES.login} className="hidden rounded-xl px-3 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-3 sm:inline-flex">
                    Iniciar sesión
                  </Link>
                  <Link
                    to={ROUTES.register}
                    className="inline-flex h-9 items-center rounded-xl bg-ceis-dark px-3.5 max-[23rem]:hidden text-sm font-semibold text-white transition-colors hover:bg-udec-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary"
                  >
                    Registrarme
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={() => toggleMenu('all')}
                aria-label="Abrir menú de navegación"
                aria-expanded={menuOpen}
                aria-controls="menu-publico"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-fg transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-ceis-primary lg:hidden"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* La barra crece y descubre las tarjetas (CardNav) */}
          <div
            id="menu-publico"
            inert={!menuOpen}
            className={cn(
              'grid transition-[grid-template-rows] ease-out motion-reduce:transition-none',
              // Abre en 220 ms y cierra antes
              menuOpen ? 'grid-rows-[1fr] duration-[220ms]' : 'grid-rows-[0fr] duration-150'
            )}
          >
            <div className="overflow-hidden">
              <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto px-4 pb-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-2 lg:flex-row">
                  {navGroups.map((group, index) => (
                    <section
                      key={group.id}
                      aria-label={group.name}
                      className={cn(
                        'min-w-0 rounded-xl p-4 text-white transition-[flex-grow] duration-200 ease-out motion-reduce:transition-none lg:min-h-56 lg:basis-0 lg:p-5',
                        openGroup === group.id ? 'lg:grow-[1.6]' : 'lg:grow',
                        CARD_COLORS[index]
                      )}
                    >
                      <p className="text-lg font-semibold tracking-tight lg:text-xl">{group.name}</p>
                      <ul className="mt-2 lg:mt-6">
                        {group.links.map((link) => (
                          <li key={link.path}>
                            <Link
                              to={link.path}
                              onClick={closeMenu}
                              aria-current={pathname === link.path ? 'page' : undefined}
                              className="group/link flex items-center gap-3 rounded-lg px-2 py-2 -mx-2 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white aria-[current=page]:bg-white/12"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold">{link.name}</span>
                                <span className="block truncate text-[13px] text-white/80">{link.hint}</span>
                              </span>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-white/80 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" aria-hidden />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>

                {/* Lo que en pantallas angostas no cabe en la barra */}
                <div className="mt-2 flex flex-wrap gap-2 lg:hidden">
                  <button
                    type="button"
                    className={cn(menuAction, 'md:hidden')}
                    onClick={() => {
                      closeMenu();
                      setPaletteOpen(true);
                    }}
                  >
                    <Search className="h-4 w-4" /> Buscar
                  </button>
                  {!isAuthenticated && (
                    <Link to={ROUTES.login} onClick={closeMenu} className={menuAction}>
                      <LogIn className="h-4 w-4" /> Iniciar sesión
                    </Link>
                  )}
                  {!isAuthenticated && (
                    // En pantallas de 320 px no cabe en la barra
                    <Link to={ROUTES.register} onClick={closeMenu} className={cn(menuAction, 'min-[23rem]:hidden')}>
                      Registrarme
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Paleta de comandos global (Ctrl+K) */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
};

export default PublicHeader;
