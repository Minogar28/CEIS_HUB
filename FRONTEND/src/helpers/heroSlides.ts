import type { HeroSlide, HeroSlideCta } from '@/components/ui/HeroCarousel';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle } from '@/types/news.types';

/**
 * Convierte un artículo de noticias en una diapositiva del HeroCarousel.
 * Compartido entre el inicio y Noticias (destacadas). Solo datos: el carrusel decide qué pintar.
 */
export function newsToHeroSlide(
  article: NewsArticle,
  cta: HeroSlideCta,
  eyebrow?: string
): HeroSlide {
  return {
    id: article.id,
    eyebrow,
    badge: article.category,
    meta: `Publicado el ${formatDate(article.publishedAt)} · ${article.readTime} de lectura`,
    title: article.title,
    description: article.excerpt,
    ctas: [cta],
    imageUrl: article.imageUrl,
    decor: article.imageUrl ? undefined : 'news',
  };
}
