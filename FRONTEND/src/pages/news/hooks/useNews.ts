import { FROM_LIST } from '@/hooks/useContentDetail';
import { detailPath } from '@/helpers/contentDetail';
import { ROUTES } from '@/routes/routes';
import { useEffect, useMemo, useState } from 'react';
import type { HeroSlide } from '@/components/ui/HeroCarousel';
import { newsToHeroSlide } from '@/helpers/heroSlides';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useSiteSection } from '@/hooks/useSiteModules';
import { listNews, type ListNewsParams } from '@/services/news.service';
import type { NewsArticle, NewsCategory } from '@/types/news.types';

export const NEWS_PAGE_SIZE = 9;
const ALL = 'Todas';

// El servidor ordena destacadas primero y luego las más recientes: las tres primeras son el carrusel
const loadHeroArticles = () => listNews({ limit: 3 }).then((r) => r.data);

/**
 * Búsqueda, filtros y artículo activo de la página de noticias. La búsqueda (título, resumen y
 * etiquetas), la categoría y la página viajan al servidor.
 */
export function useNews() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>(ALL);
  const featured = useSiteSection('news', 'featured');
  const featuredEyebrow = featured?.eyebrow ?? '';
  const search = useDebouncedValue(searchTerm.trim());

  const list = usePaginatedList<NewsArticle, ListNewsParams>(listNews, { limit: NEWS_PAGE_SIZE });
  const { setParams } = list;
  useEffect(() => {
    setParams({ search: search || undefined, category: selectedCategory === ALL ? undefined : selectedCategory });
  }, [search, selectedCategory, setParams]);

  const hero = useAsyncResource(loadHeroArticles, []);
  const heroSlides = useMemo<HeroSlide[]>(
    () =>
      (hero.data ?? []).map((article) =>
        newsToHeroSlide(
          article,
          { label: 'Leer comunicado completo', to: detailPath(ROUTES.news, article), state: FROM_LIST, variant: 'solid', icon: 'arrow' },
          featuredEyebrow
        )
      ),
    [hero.data, featuredEyebrow]
  );

  const isFiltering = searchTerm !== '' || selectedCategory !== ALL;

  return {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    news: list.items,
    page: list.page,
    totalPages: list.totalPages,
    total: list.total,
    setPage: list.setPage,
    isLoading: list.isLoading,
    error: list.error,
    reload: list.refresh,
    heroSlides: featured?.visible && !isFiltering ? heroSlides : [],
    clearFilters: () => {
      setSearchTerm('');
      setSelectedCategory(ALL);
    },
  };
}
