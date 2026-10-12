import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { newsToHeroSlide, type HeroSlide } from '@/components/ui/HeroCarousel';
import { MOCK_NEWS } from '@/mocks/mockNewsData';
import type { NewsArticle, NewsCategory } from '@/types/news.types';
import { filterNews, pickHeroArticles } from '../helpers/news';

/** Búsqueda, filtros y artículo activo de la página de noticias. */
export function useNews() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('Todas');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const filteredNews = filterNews(MOCK_NEWS, selectedCategory, searchTerm);

  const heroSlides = useMemo<HeroSlide[]>(
    () =>
      pickHeroArticles(MOCK_NEWS).map((article) =>
        newsToHeroSlide(
          article,
          {
            label: 'Leer Comunicado Completo',
            onClick: () => setActiveArticle(article),
            variant: 'solid',
            icon: <ArrowRight className="w-4 h-4" />,
          },
          'Boletín Oficial de Ingeniería de Sistemas'
        )
      ),
    [setActiveArticle]
  );

  const share = (article: NewsArticle) => {
    if (navigator.share) {
      navigator
        .share({ title: article.title, text: article.excerpt, url: window.location.href })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('¡Enlace copiado al portapapeles!');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('Todas');
  };

  return {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    activeArticle,
    setActiveArticle,
    filteredNews,
    heroSlides,
    share,
    clearFilters,
  };
}
