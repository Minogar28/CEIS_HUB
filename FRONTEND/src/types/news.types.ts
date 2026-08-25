export type NewsCategory = 'Todas' | 'Académico' | 'CEIS' | 'Convocatorias' | 'Facultad' | 'Investigación';

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  date: string;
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
