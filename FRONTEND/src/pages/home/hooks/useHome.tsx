import { useMemo } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { newsToHeroSlide, type HeroSlide } from '@/components/ui/HeroCarousel';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { listNews } from '@/services/news.service';
import { listEvents } from '@/services/event.service';
import { ROUTES } from '@/routes/routes';

const loadHome = () =>
  Promise.all([
    listNews({ limit: 3 }).then((r) => r.data),
    listEvents({ tab: 'upcoming', limit: 2, sortBy: 'startDate', sortDir: 'asc' }).then((r) => r.data),
  ]);

/** Slides del hero (bienvenida + noticias destacadas), próximos eventos y noticias recientes. */
export function useHome() {
  const { data } = useAsyncResource(loadHome, []);
  const news = useMemo(() => data?.[0] ?? [], [data]);
  const upcomingEvents = data?.[1] ?? [];

  const heroSlides = useMemo<HeroSlide[]>(() => {
    const welcomeSlide: HeroSlide = {
      id: 'welcome',
      eyebrow: 'Portal Oficial Estudiantil · Universidad de Cartagena',
      title: 'Bienvenido al Hub de',
      titleHighlight: 'Ingeniería de Sistemas',
      description:
        'Plataforma de información, recursos académicos, eventos y gestión estudiantil liderada por el Consejo Estudiantil de Ingeniería de Sistemas (CEIS).',
      ctas: [
        {
          label: 'Unirse a la Comunidad',
          to: ROUTES.register,
          variant: 'solid',
          icon: <ArrowRight className="w-4 h-4" />,
        },
        {
          label: 'Ver Pensum',
          to: ROUTES.curriculum,
          variant: 'outline',
          icon: <BookOpen className="w-4 h-4" />,
        },
      ],
    };

    const newsSlides = news.map((article) =>
      newsToHeroSlide(
        article,
        {
          label: 'Leer Noticia Completa',
          to: ROUTES.news,
          variant: 'solid',
          icon: <ArrowRight className="w-4 h-4" />,
        },
        'Portal Oficial Estudiantil · Noticias Destacadas'
      )
    );

    return [welcomeSlide, ...newsSlides];
  }, [news]);

  return { heroSlides, recentNews: news.slice(0, 2), upcomingEvents };
}
