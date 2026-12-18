import { includesText } from '@/helpers/text';
import type { NewsArticle, NewsCategory } from '@/types/news.types';

/** Valor del filtro que no filtra; las categorías salen del catálogo (useCatalogNames('news_categories')). */
export const ALL_NEWS_CATEGORIES = 'Todas';

/** Filtra noticias por categoría y por título, extracto o etiquetas. */
export function filterNews(
  articles: NewsArticle[],
  category: NewsCategory,
  searchTerm: string
): NewsArticle[] {
  return articles.filter(
    (item) =>
      (category === 'Todas' || item.category === category) &&
      includesText(searchTerm, item.title, item.excerpt, ...item.tags)
  );
}

/** Destacadas primero, tope de `limit` slides para el carrusel. */
export function pickHeroArticles(articles: NewsArticle[], limit = 3): NewsArticle[] {
  const featured = articles.filter((item) => item.isFeatured);
  const rest = articles.filter((item) => !item.isFeatured);
  return [...featured, ...rest].slice(0, limit);
}
