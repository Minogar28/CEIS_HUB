import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FlaskConical, GraduationCap } from 'lucide-react';
import { ROUTES } from '@/routes/routes';

/** Footer institucional del sitio público. */
export const PublicFooter: React.FC = () => (
  <footer className="bg-slate-900 text-white border-t border-slate-800 pt-12 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-800">
        {/* Columna 1: Identidad */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-ceis-secondary to-ceis-accent flex items-center justify-center text-white">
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
              <Link to={ROUTES.news} className="hover:text-ceis-secondary transition-colors">
                Noticias y Comunicados
              </Link>
            </li>
            <li>
              <Link to={ROUTES.events} className="hover:text-ceis-secondary transition-colors">
                Calendario de Eventos
              </Link>
            </li>
            <li>
              <Link
                to={ROUTES.seedbeds}
                className="inline-flex items-center gap-1 hover:text-ceis-secondary transition-colors"
              >
                <FlaskConical className="w-3 h-3" /> Semilleros de Investigación
              </Link>
            </li>
            <li>
              <Link to={ROUTES.curriculum} className="hover:text-ceis-secondary transition-colors">
                Pensum Interactivo
              </Link>
            </li>
            <li>
              <Link to={ROUTES.aboutCeis} className="hover:text-ceis-secondary transition-colors">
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
                className="inline-flex items-center gap-1 hover:text-ceis-secondary transition-colors"
              >
                Portal Universidad <ExternalLink className="w-3 h-3" />
              </a>
            </li>
            <li>
              <a
                href="https://sia.unicartagena.edu.co"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-ceis-secondary transition-colors"
              >
                Plataforma SIA <ExternalLink className="w-3 h-3" />
              </a>
            </li>
            <li>
              <a
                href="https://aulavirtual.unicartagena.edu.co"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-ceis-secondary transition-colors"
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
);

export default PublicFooter;
