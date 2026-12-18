/** Nombre de una entrada del catálogo `news_categories`; 'Todas' solo en filtros. */
export type NewsCategory = string;

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  /** Fecha ISO 8601 de publicación. */
  publishedAt: string;
  author: {
    name: string;
    role: string;
    avatar?: string;
  };
  readTime: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  isFeatured?: boolean;
  tags: string[];
  links?: {
    label: string;
    url: string;
  }[];
}

/** Categoría real de una noticia (sin la opción de filtro 'Todas'). */
export type NewsArticleCategory = string;

export interface NewsPayload {
  title: string;
  category: NewsArticleCategory;
  publishedAt?: string;
  author: { name: string; role: string; avatar?: string };
  excerpt: string;
  content: string;
  imageUrl?: string;
  isFeatured: boolean;
  tags: string[];
  links: { label: string; url: string }[];
}
