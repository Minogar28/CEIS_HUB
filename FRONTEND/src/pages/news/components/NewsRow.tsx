import React from 'react';
import { Newspaper } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ContentRow } from '@/components/ui/ContentRow';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle } from '@/types/news.types';

export const NewsRow: React.FC<{
  news: NewsArticle;
  onOpen: (news: NewsArticle) => void;
}> = ({ news, onOpen }) => (
  <ContentRow
    title={news.title}
    description={news.excerpt}
    imageUrl={news.imageUrl}
    icon={Newspaper}
    badges={<Badge variant="primary">{news.category}</Badge>}
    meta={`${formatDate(news.publishedAt)} · ${news.readTime} de lectura`}
    renderTitle={(title) => (
      <button type="button" onClick={() => onOpen(news)} className="text-left hover:text-ceis-primary cursor-pointer">
        {title}
      </button>
    )}
  />
);
