import { ROUTES } from '@/routes/routes';
import { FROM_LIST } from '@/hooks/useContentDetail';
import { detailPath } from '@/helpers/contentDetail';
import { Link } from 'react-router-dom';
import React from 'react';
import { Newspaper } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ContentRow } from '@/components/ui/ContentRow';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle } from '@/types/news.types';

export const NewsRow: React.FC<{ news: NewsArticle }> = ({ news }) => (
  <ContentRow
    title={news.title}
    description={news.excerpt}
    imageUrl={news.imageUrl}
    icon={Newspaper}
    badges={<Badge variant="primary">{news.category}</Badge>}
    meta={`${formatDate(news.publishedAt)} · ${news.readTime} de lectura`}
    renderTitle={(title) => (
      <Link to={detailPath(ROUTES.news, news)} state={FROM_LIST} className="rounded hover:text-ceis-primary">
        {title}
      </Link>
    )}
  />
);
