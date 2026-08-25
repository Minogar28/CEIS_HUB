import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { GraduationCap, LogIn, User as UserIcon, LogOut, BookOpen, Calendar, Newspaper, Users, ExternalLink } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/routes';

export const PublicLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Inicio', path: ROUTES.home, icon: null },
    { name: 'Noticias', path: ROUTES.news, icon: <Newspaper className="w-4 h-4" /> },
    { name: 'Eventos', path: ROUTES.events, icon: <Calendar className="w-4 h-4" /> },
    { name: 'Pensum', path: ROUTES.curriculum, icon: <BookOpen className="w-4 h-4" /> },
    { name: 'Sobre el CEIS', path: ROUTES.aboutCeis, icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to={ROUTES.home} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#1c8793] to-[#4677ea] flex items-center justify-center text-white shadow-md shadow-[#1c8793]/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-[#0f4c81] to-[#1c8793] bg-clip-text text-transparent">
                CEIS HUB
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-500 tracking-wider uppercase -mt-1">
                Ingeniería de Sistemas · UdeC
              </span>
            </div>
          </Link>

          {/* Nav Links Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#1c8793]/10 text-[#1c8793] font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Auth Actions */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-800">{user.name}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider">{user.role}</span>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#1c8793]/10 border border-[#1c8793]/30 flex items-center justify-center text-[#1c8793] font-bold text-xs">
                  <UserIcon className="w-4 h-4" />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  title="Cerrar Sesión"
                  className="text-slate-500 hover:text-rose-600 p-2"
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
                    Registro Estudiante
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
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
