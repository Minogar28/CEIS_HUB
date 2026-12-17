export type NewsCategory = 'Todas' | 'Académico' | 'CEIS' | 'Convocatorias' | 'Facultad' | 'Investigación';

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
export type NewsArticleCategory = Exclude<NewsCategory, 'Todas'>;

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
