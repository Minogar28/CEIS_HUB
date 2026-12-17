import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Compass,
  FlaskConical,
  GraduationCap,
  Home,
  Info,
  LogIn,
  Newspaper,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { normalizeSearchText, cn, formatDate, formatDateRange } from '@/helpers/utils';
import { ROUTES, buildPath } from '@/routes/routes';
import { listSeedbeds } from '@/services/seedbed.service';
import { loadAllEvents, loadAllNews } from '@/helpers/publicContent';
import { getCurriculum, listCurricula } from '@/services/curriculum.service';
import type { Subject } from '@/types/curriculum.types';
import type { Seedbed } from '@/types/seedbeds.types';
import type { NewsArticle } from '@/types/news.types';
import type { AcademicEvent } from '@/types/events.types';

interface PaletteData {
  seedbeds: Seedbed[];
  news: NewsArticle[];
  events: AcademicEvent[];
  /** Asignaturas del pensum vigente más reciente. */
  subjects: Subject[];
}

const EMPTY_DATA: PaletteData = { seedbeds: [], news: [], events: [], subjects: [] };

/** Asignaturas del pensum vigente más reciente (la paleta no elige versión). */
const loadCurrentSubjects = async (): Promise<Subject[]> => {
  const [latest] = (await listCurricula({ current: true })).sort((a, b) => b.year - a.year);
  return latest ? ((await getCurriculum(latest.id)).subjects ?? []) : [];
};

export type SearchCategory = 'navigation' | 'seedbed' | 'curriculum' | 'news' | 'event';

export interface SearchResultItem {
  id: string;
  category: SearchCategory;
  categoryLabel: string;
  title: string;
  subtitle?: string;
  path: string;
  tags?: string[];
  icon?: React.ReactNode;
}

const STATIC_NAV_ITEMS: SearchResultItem[] = [
  {
    id: 'nav-home',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Inicio',
    subtitle: 'Página principal de CEIS HUB',
    path: ROUTES.home,
    icon: <Home className="w-4 h-4" />,
  },
  {
    id: 'nav-news',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Noticias y Comunicados',
    subtitle: 'Boletín oficial, adiciones, cancelaciones y convocatorias',
    path: ROUTES.news,
    icon: <Newspaper className="w-4 h-4" />,
  },
  {
    id: 'nav-events',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Eventos y Actividades',
    subtitle: 'Semana de Sistemas, Hackathons y Talleres',
    path: ROUTES.events,
    icon: <Calendar className="w-4 h-4" />,
  },
  {
    id: 'nav-seedbeds',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Semilleros de Investigación',
    subtitle: 'Grupos estudiantiles y líneas de investigación',
    path: ROUTES.seedbeds,
    icon: <FlaskConical className="w-4 h-4" />,
  },
  {
    id: 'nav-curriculum',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Pensum Interactivo',
    subtitle: 'Malla curricular de 10 semestres y simulador de créditos',
    path: ROUTES.curriculum,
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'nav-about',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Sobre el CEIS',
    subtitle: 'Mesa directiva, comités de trabajo, estatutos y contacto',
    path: ROUTES.aboutCeis,
    icon: <Info className="w-4 h-4" />,
  },
  {
    id: 'nav-register',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Registro de Estudiante',
    subtitle: 'Crea tu cuenta institucional en CEIS HUB',
    path: ROUTES.register,
    icon: <UserPlus className="w-4 h-4" />,
  },
  {
    id: 'nav-login',
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: 'Iniciar Sesión',
    subtitle: 'Acceso a la plataforma con tu correo institucional',
    path: ROUTES.login,
    icon: <LogIn className="w-4 h-4" />,
  },
];

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsListRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [data, setData] = useState<PaletteData | null>(null);
  const { seedbeds, news, events, subjects } = data ?? EMPTY_DATA;

  useBodyScrollLock(open);
  useEscapeKey(onClose, open);

  // Contenido buscable: se carga la primera vez que se abre la paleta.
  // Cada fuente falla por separado para que una caída no vacíe las demás.
  useEffect(() => {
    if (!open || data) return;
    let mounted = true;
    const safe = <T,>(promise: Promise<T[]>) => promise.catch(() => [] as T[]);
    Promise.all([
      safe(listSeedbeds({ limit: 100 }).then((r) => r.data)),
      safe(loadAllNews()),
      safe(loadAllEvents()),
      safe(loadCurrentSubjects()),
    ]).then(([seedbedList, newsList, eventList, subjectList]) => {
      if (mounted) setData({ seedbeds: seedbedList, news: newsList, events: eventList, subjects: subjectList });
    });
    return () => {
      mounted = false;
    };
  }, [open, data]);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }

  // Enfocar input al abrir
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Filtrado multi-entidad normalizado e insensible a tildes
  const filteredResults = useMemo<SearchResultItem[]>(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return STATIC_NAV_ITEMS;
    }

    const normQuery = normalizeSearchText(trimmed);

    // 1. Navegación estática
    const navMatches = STATIC_NAV_ITEMS.filter(
      (item) =>
        normalizeSearchText(item.title).includes(normQuery) ||
        (item.subtitle && normalizeSearchText(item.subtitle).includes(normQuery))
    );

    // 2. Semilleros
    const seedbedMatches: SearchResultItem[] = seedbeds
      .filter(
        (s) =>
          normalizeSearchText(s.name).includes(normQuery) ||
          normalizeSearchText(s.acronym).includes(normQuery) ||
          normalizeSearchText(s.researchLine).includes(normQuery) ||
          normalizeSearchText(s.description).includes(normQuery) ||
          s.tags.some((tag) => normalizeSearchText(tag).includes(normQuery))
      )
      .slice(0, 5)
      .map((s) => ({
        id: `seedbed-${s.id}`,
        category: 'seedbed',
        categoryLabel: 'Semilleros',
        title: `${s.acronym} — ${s.name}`,
        subtitle: `${s.researchLine} · ${s.members.length} integrantes`,
        path: buildPath(ROUTES.seedbedDetail, { slug: s.slug }),
        icon: <FlaskConical className="w-4 h-4" />,
      }));

    // 3. Noticias
    const newsMatches: SearchResultItem[] = news.filter(
      (n) =>
        normalizeSearchText(n.title).includes(normQuery) ||
        normalizeSearchText(n.excerpt).includes(normQuery) ||
        normalizeSearchText(n.category).includes(normQuery) ||
        n.tags.some((tag) => normalizeSearchText(tag).includes(normQuery))
    )
      .slice(0, 4)
      .map((n) => ({
        id: `news-${n.id}`,
        category: 'news',
        categoryLabel: 'Noticias',
        title: n.title,
        subtitle: `${n.category} · ${formatDate(n.publishedAt)}`,
        path: ROUTES.news,
        icon: <Newspaper className="w-4 h-4" />,
      }));

    // 4. Eventos
    const eventMatches: SearchResultItem[] = events.filter(
      (e) =>
        normalizeSearchText(e.title).includes(normQuery) ||
        normalizeSearchText(e.description).includes(normQuery) ||
        normalizeSearchText(e.type).includes(normQuery) ||
        normalizeSearchText(e.location).includes(normQuery) ||
        (e.speaker?.name && normalizeSearchText(e.speaker.name).includes(normQuery))
    )
      .slice(0, 4)
      .map((e) => ({
        id: `event-${e.id}`,
        category: 'event',
        categoryLabel: 'Eventos',
        title: e.title,
        subtitle: `${e.type} · ${formatDateRange(e.startDate, e.endDate)} (${e.isVirtual ? 'Virtual' : 'Presencial'})`,
        path: ROUTES.events,
        icon: <Calendar className="w-4 h-4" />,
      }));

    // 5. Asignaturas del Pensum
    const curriculumMatches: SearchResultItem[] = subjects.filter(
      (subj) =>
        normalizeSearchText(subj.name).includes(normQuery) ||
        normalizeSearchText(subj.code).includes(normQuery) ||
        normalizeSearchText(subj.areaLabel).includes(normQuery) ||
        normalizeSearchText(subj.description).includes(normQuery)
    )
      .slice(0, 6)
      .map((subj) => ({
        id: `curriculum-${subj.code}`,
        category: 'curriculum',
        categoryLabel: 'Pensum',
        title: `${subj.name} (${subj.code})`,
        subtitle: `Semestre ${subj.semester} · ${subj.credits} créditos · ${subj.areaLabel}`,
        path: ROUTES.curriculum,
        icon: <GraduationCap className="w-4 h-4" />,
      }));

    return [
      ...navMatches,
      ...seedbedMatches,
      ...curriculumMatches,
      ...newsMatches,
      ...eventMatches,
    ];
  }, [query, seedbeds, news, events, subjects]);

  const activeIndex =
    filteredResults.length > 0
      ? Math.min(selectedIndex, filteredResults.length - 1)
      : 0;

  const handleSelect = (item: SearchResultItem) => {
    onClose();
    navigate(item.path);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredResults.length ? (prev + 1) % filteredResults.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredResults.length ? (prev - 1 + filteredResults.length) % filteredResults.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredResults[activeIndex]) {
        handleSelect(filteredResults[activeIndex]);
      }
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-overlay backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Búsqueda global en CEIS HUB"
        className="w-full max-w-2xl glass-strong rounded-2xl overflow-hidden flex flex-col max-h-[80vh] animate-glass-in"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Barra de entrada de búsqueda */}
        <div className="relative flex items-center px-4 border-b border-border bg-surface">
          <Search className="w-5 h-5 text-fg-subtle shrink-0 ml-1" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={filteredResults.length > 0}
            aria-controls="command-palette-listbox"
            aria-autocomplete="list"
            aria-activedescendant={
              filteredResults[activeIndex] ? `option-${filteredResults[activeIndex].id}` : undefined
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Escribe para buscar páginas, semilleros, materias o eventos..."
            className="w-full py-4 px-3 text-sm sm:text-base text-fg placeholder:text-fg-subtle bg-transparent focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
              className="p-1.5 rounded-lg text-fg-subtle hover:text-fg hover:bg-surface-3 cursor-pointer"
              title="Limpiar"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block text-[10px] font-mono text-fg-subtle border border-border bg-surface-2 px-2 py-1 rounded-md">
              ESC
            </kbd>
          )}
        </div>

        {/* Lista de resultados */}
        <div
          ref={resultsListRef}
          id="command-palette-listbox"
          role="listbox"
          aria-label="Resultados de búsqueda"
          className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1"
        >
          {filteredResults.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Compass className="w-10 h-10 text-fg-subtle mx-auto mb-2 opacity-60" />
              <p className="text-sm font-semibold text-fg">No se encontraron coincidencias</p>
              <p className="text-xs text-fg-muted mt-1 max-w-sm mx-auto">
                No hay resultados para «{query}». Prueba con el nombre de un semillero, materia o evento.
              </p>
            </div>
          ) : (
            filteredResults.map((item, index) => {
              const isSelected = index === activeIndex;
              return (
                <div
                  key={item.id}
                  id={`option-${item.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all duration-150',
                    isSelected
                      ? 'bg-ceis-primary/10 text-ceis-primary shadow-xs'
                      : 'hover:bg-surface-2 text-fg'
                  )}
                >
                  <div
                    className={cn(
                      'shrink-0 w-8 h-8 rounded-xl flex items-center justify-center border',
                      isSelected
                        ? 'bg-surface border-ceis-primary/30 shadow-xs'
                        : 'bg-surface-2 border-border/80'
                    )}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">{item.title}</span>
                      <span
                        className={cn(
                          'text-[10px] font-bold px-1.5 py-0.5 rounded-md border uppercase tracking-wider',
                          isSelected
                            ? 'bg-ceis-primary/20 text-ceis-primary border-ceis-primary/30'
                            : 'bg-surface-3 text-fg-muted border-border'
                        )}
                      >
                        {item.categoryLabel}
                      </span>
                    </div>
                    {item.subtitle && (
                      <p className="text-xs text-fg-muted truncate mt-0.5">{item.subtitle}</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer con atajos de teclado */}
        <div className="px-4 py-2.5 bg-surface-2 border-t border-border flex items-center justify-between text-[11px] text-fg-subtle">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="font-mono bg-surface border border-border px-1.5 py-0.5 rounded shadow-xs">
                ↑
              </kbd>
              <kbd className="font-mono bg-surface border border-border px-1.5 py-0.5 rounded shadow-xs">
                ↓
              </kbd>{' '}
              navegar
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="font-mono bg-surface border border-border px-1.5 py-0.5 rounded shadow-xs">
                ↵
              </kbd>{' '}
              seleccionar
            </span>
          </div>
          <span className="hidden sm:inline">Consejo Estudiantil de Ingeniería de Sistemas</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CommandPalette;
