import { detailPath } from '@/helpers/contentDetail';
import { useEffect, useMemo, useState } from 'react';
import { Calendar, FlaskConical, GraduationCap, Newspaper, type LucideIcon } from 'lucide-react';
import { loadCurrentSubjects, type CatalogSubject } from '@/helpers/publicContent';
import { includesText } from '@/helpers/text';
import { formatDate, formatDateRange } from '@/helpers/utils';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { ROUTES, buildPath } from '@/routes/routes';
import { PUBLIC_PAGES, canSeePage } from '@/routes/publicNav';
import { useAuth } from '@/hooks/useAuth';
import { listEvents } from '@/services/event.service';
import { listNews } from '@/services/news.service';
import { listSeedbeds } from '@/services/seedbed.service';
import type { AcademicEvent } from '@/types/events.types';
import type { NewsArticle } from '@/types/news.types';
import type { Seedbed } from '@/types/seedbeds.types';

/** Id del campo; el atajo Ctrl+K lo distingue de los demás formularios. */
export const SEARCH_INPUT_ID = 'buscador';

export type SearchCategory = 'navigation' | 'seedbed' | 'curriculum' | 'news' | 'event';

export interface SearchResultItem {
  id: string;
  category: SearchCategory;
  categoryLabel: string;
  title: string;
  subtitle?: string;
  path: string;
  /** Componente del ícono: el resultado es un dato, el componente lo pinta. */
  icon: LucideIcon;
}

// Páginas públicas: la misma lista que la barra superior (routes/publicNav)
const NAV_ITEMS = PUBLIC_PAGES.map((page) => ({
  page,
  item: {
    id: `nav-${page.id}`,
    category: 'navigation',
    categoryLabel: 'Navegación',
    title: page.label,
    subtitle: page.hint,
    path: page.path,
    icon: page.icon,
  } satisfies SearchResultItem,
  keywords: page.keywords,
}));

const safe = <T,>(promise: Promise<T[]>) => promise.catch(() => [] as T[]);

// Semilleros y asignaturas son pocos: se traen al abrir el buscador y se filtran aquí
const loadLocal = () =>
  Promise.all([safe(listSeedbeds({ limit: 100 }).then((r) => r.data)), safe(loadCurrentSubjects())]);

const seedbedResult = (s: Seedbed): SearchResultItem => ({
  id: `seedbed-${s.id}`,
  category: 'seedbed',
  categoryLabel: 'Semilleros',
  title: `${s.acronym} — ${s.name}`,
  subtitle: [s.researchLine, `${s.members.length} integrantes`].filter(Boolean).join(' · '),
  path: buildPath(ROUTES.seedbedDetail, { slug: s.slug }),
  icon: FlaskConical,
});

const subjectResult = (subj: CatalogSubject): SearchResultItem => ({
  id: `curriculum-${subj.curriculumCode}-${subj.code}`,
  category: 'curriculum',
  categoryLabel: 'Pensum',
  title: `${subj.name} (${subj.code})`,
  subtitle: `${subj.curriculumName} · Semestre ${subj.semester} · ${subj.credits} créditos`,
  path: `${ROUTES.curriculum}?pensum=${encodeURIComponent(subj.curriculumCode)}`,
  icon: GraduationCap,
});

const newsResult = (n: NewsArticle): SearchResultItem => ({
  id: `news-${n.id}`,
  category: 'news',
  categoryLabel: 'Noticias',
  title: n.title,
  subtitle: `${n.category} · ${formatDate(n.publishedAt)}`,
  path: detailPath(ROUTES.news, n),
  icon: Newspaper,
});

const eventResult = (e: AcademicEvent): SearchResultItem => ({
  id: `event-${e.id}`,
  category: 'event',
  categoryLabel: 'Eventos',
  title: e.title,
  subtitle: `${e.type} · ${formatDateRange(e.startDate, e.endDate)} (${e.isVirtual ? 'Virtual' : 'Presencial'})`,
  path: detailPath(ROUTES.events, e),
  icon: Calendar,
});

/**
 * Resultados del buscador para `query`. Noticias y eventos se buscan en el servidor (pueden ser
 * muchos); páginas, semilleros y asignaturas, aquí. Cada fuente falla por separado.
 */
export function useSiteSearch(open: boolean, query: string): { results: SearchResultItem[]; isLoading: boolean } {
  const [local, setLocal] = useState<Awaited<ReturnType<typeof loadLocal>> | null>(null);
  const { isAuthenticated, hasPermission } = useAuth();
  const navItems = useMemo(() => NAV_ITEMS.filter((n) => canSeePage(n.page, isAuthenticated, hasPermission)), [isAuthenticated, hasPermission]);
  useEffect(() => {
    if (!open || local) return;
    let mounted = true;
    void loadLocal().then((data) => {
      if (mounted) setLocal(data);
    });
    return () => {
      mounted = false;
    };
  }, [open, local]);

  const trimmed = query.trim();
  const remoteQuery = useDebouncedValue(open ? trimmed : '');
  const remote = useAsyncResource(
    () =>
      remoteQuery
        ? Promise.all([
            safe(listNews({ search: remoteQuery, limit: 4 }).then((r) => r.data)),
            safe(listEvents({ search: remoteQuery, limit: 4 }).then((r) => r.data)),
          ])
        : Promise.resolve([[], []] as [NewsArticle[], AcademicEvent[]]),
    [remoteQuery]
  );

  const results = useMemo(() => {
    if (!trimmed) return navItems.map((n) => n.item);
    const [seedbeds, subjects] = local ?? [[], []];
    const [news, events] = remote.data ?? [[], []];
    return [
      ...navItems.filter((n) => includesText(trimmed, n.item.title, n.item.subtitle, n.keywords)).map((n) => n.item),
      ...seedbeds
        .filter((s) => includesText(trimmed, s.name, s.acronym, s.researchLine, s.description, ...s.tags))
        .slice(0, 5)
        .map(seedbedResult),
      ...subjects
        .filter((subj) => includesText(trimmed, subj.name, subj.code, subj.areaLabel, subj.description))
        .slice(0, 6)
        .map(subjectResult),
      ...news.map(newsResult),
      ...events.map(eventResult),
    ];
  }, [trimmed, local, remote.data, navItems]);

  return { results, isLoading: trimmed !== '' && (!local || remoteQuery !== trimmed || remote.isLoading) };
}
