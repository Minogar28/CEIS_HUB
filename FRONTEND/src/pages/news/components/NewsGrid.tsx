import { ROUTES } from '@/routes/routes';
import { FROM_LIST } from '@/hooks/useContentDetail';
import { detailPath } from '@/helpers/contentDetail';
import { Link } from 'react-router-dom';
import React from 'react';
import { Calendar, Clock, Newspaper } from 'lucide-react';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { useReactionsFor } from '@/hooks/useReactions';
import { ContentGrid } from '@/components/ui/ContentGrid';
import { BRAND } from '@/config/brand';
import { mediaUrl } from '@/helpers/media';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle, NewsCategory } from '@/types/news.types';

const ACCENTS: Partial<Record<NewsCategory, string>> = {
  Académico: BRAND.accent,
  CEIS: BRAND.primary,
  Convocatorias: BRAND.amber,
  Investigación: BRAND.secondary,
};

const NewsBody: React.FC<{ news: NewsArticle }> = ({ news }) => (
  <>
    <h3 className="text-base font-semibold leading-snug text-fg">
      {/* El enlace cubre también la portada: toda la tarjeta es un único objetivo */}
      <Link
        to={detailPath(ROUTES.news, news)}
        state={FROM_LIST}
        className="after:absolute after:inset-x-0 after:-top-80 after:bottom-0 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ceis-primary"
      >
        {news.title}
      </Link>
    </h3>
    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-fg-muted">{news.excerpt}</p>
    <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-[13px] text-fg-muted">
      <span className="flex items-center gap-3">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" /> {formatDate(news.publishedAt)}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" /> {news.readTime}
        </span>
      </span>
      <ReactionHeart type="news" id={news.id} title={news.title} />
    </div>
  </>
);

export const NewsGrid: React.FC<{ articles: NewsArticle[] }> = ({ articles }) => {
  useReactionsFor(
    'news',
    articles.map((news) => news.id)
  );
  return (
    <ContentGrid
      items={articles.map((news) => ({
        key: news.id,
        image: mediaUrl(news.imageUrl),
        placeholder: <Newspaper className="h-10 w-10" />,
        accent: ACCENTS[news.category] ?? BRAND.dark,
        overlay: (
          <span className="absolute left-2.5 top-2.5 rounded-lg bg-surface px-2 py-1 text-xs font-medium text-fg">
            {news.category}
          </span>
        ),
        content: <NewsBody news={news} />,
      }))}
    />
  );
};

export default NewsGrid;
