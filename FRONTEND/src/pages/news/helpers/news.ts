import type { NewsArticle, NewsCategory } from '@/types/news.types';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Todas',
  'Académico',
  'CEIS',
  'Convocatorias',
  'Facultad',
  'Investigación',
];

/** Filtra noticias por categoría y por título, extracto o etiquetas. */
export function filterNews(
  articles: NewsArticle[],
  category: NewsCategory,
  searchTerm: string
): NewsArticle[] {
  const needle = searchTerm.toLowerCase();
  return articles.filter((item) => {
    const matchesCategory = category === 'Todas' || item.category === category;
    const matchesSearch =
      item.title.toLowerCase().includes(needle) ||
      item.excerpt.toLowerCase().includes(needle) ||
      item.tags.some((tag) => tag.toLowerCase().includes(needle));
    return matchesCategory && matchesSearch;
  });
}

/** Destacadas primero, tope de `limit` slides para el carrusel. */
export function pickHeroArticles(articles: NewsArticle[], limit = 3): NewsArticle[] {
  const featured = articles.filter((item) => item.isFeatured);
  const rest = articles.filter((item) => !item.isFeatured);
  return [...featured, ...rest].slice(0, limit);
}
