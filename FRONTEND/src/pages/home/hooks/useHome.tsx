import { useMemo } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { newsToHeroSlide, type HeroSlide } from '@/components/ui/HeroCarousel';
import { MOCK_NEWS } from '@/mocks/mockNewsData';
import { ROUTES } from '@/routes/routes';

/** Slides del hero (bienvenida + noticias destacadas) y noticias recientes. */
export function useHome() {
  const recentNews = MOCK_NEWS.slice(0, 2);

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

    const newsSlides = MOCK_NEWS.slice(0, 3).map((article) =>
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
  }, []);

  return { heroSlides, recentNews };
}
