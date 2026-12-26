import { detailPath } from '@/helpers/contentDetail';
import { useMemo } from 'react';
import type { HeroSlide } from '@/components/ui/HeroCarousel';
import { newsToHeroSlide } from '@/helpers/heroSlides';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useSiteSection } from '@/hooks/useSiteModules';
import { listNews } from '@/services/news.service';
import { listEvents } from '@/services/event.service';
import { listPublicForms } from '@/services/forms.service';
import { getMemories } from '@/services/site.service';
import { ROUTES } from '@/routes/routes';

const loadHome = () =>
  Promise.all([
    listNews({ limit: 3 }).then((r) => r.data),
    listEvents({ tab: 'upcoming', limit: 3, sortBy: 'startDate', sortDir: 'asc' }).then((r) => r.data),
    // Los formularios y los recuerdos son un extra: si fallan, la portada sigue
    listPublicForms().catch(() => []),
    getMemories().catch(() => []),
  ]);

/**
 * Datos de la portada: slides del hero (bienvenida + noticias), próximos eventos, noticias,
 * formularios abiertos y recuerdos. Solo datos: qué ícono o imagen pintar lo decide el carrusel.
 */
export function useHome() {
  const { data, error, isLoading, reload } = useAsyncResource(loadHome, []);
  const news = useMemo(() => data?.[0] ?? [], [data]);
  const hero = useSiteSection('home', 'hero');
  const newsEyebrow = useSiteSection('home', 'news')?.eyebrow ?? '';

  const heroSlides = useMemo<HeroSlide[]>(() => {
    // La bienvenida y sus botones salen solo de la BD (Configuración → Inicio → Bienvenida)
    const welcomeSlide: HeroSlide | null =
      hero && hero.title
        ? {
            id: 'welcome',
            eyebrow: hero.eyebrow,
            title: hero.title,
            titleHighlight: hero.highlight,
            description: hero.subtitle,
            ctas: hero.items
              .filter((item) => item.title && item.url)
              .map((item, i) => ({ label: item.title, to: item.url, icon: item.icon || undefined, variant: i === 0 ? 'solid' : 'outline' })),
            decor: 'logo',
          }
        : null;

    const newsSlides = news.map((article) =>
      newsToHeroSlide(article, { label: 'Leer noticia completa', to: detailPath(ROUTES.news, article), variant: 'solid', icon: 'arrow' }, newsEyebrow)
    );

    return welcomeSlide ? [welcomeSlide, ...newsSlides] : newsSlides;
  }, [news, hero, newsEyebrow]);

  return {
    heroSlides,
    recentNews: news,
    upcomingEvents: data?.[1] ?? [],
    openForms: data?.[2] ?? [],
    memories: data?.[3] ?? [],
    isLoading,
    hasError: Boolean(error),
    reload,
  };
}
