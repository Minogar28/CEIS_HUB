import React from 'react';
import { ArrowRight, Calendar, Clock, Newspaper } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { mediaUrl } from '@/helpers/media';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle } from '@/types/news.types';

/** Tarjeta de noticia con portada (o un plano de marca si no tiene imagen). */
export const NewsCard: React.FC<{ news: NewsArticle; onOpen: (news: NewsArticle) => void }> = ({ news, onOpen }) => (
  <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ceis-primary/35 hover:shadow-[0_16px_36px_-18px_rgb(15_76_129/0.35)]">
    <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-ceis-primary/15 via-ceis-accent/10 to-ceis-secondary/15">
      {news.imageUrl ? (
        <img
          src={mediaUrl(news.imageUrl)}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <Newspaper className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-ceis-primary/40" />
      )}
      <Badge variant="primary" className="absolute left-3 top-3 glass !text-ceis-dark dark:!text-white">
        {news.category}
      </Badge>
    </div>

    <div className="flex flex-1 flex-col p-5">
      <h3 className="text-base font-semibold leading-snug text-fg transition-colors group-hover:text-ceis-primary">
        {/* El enlace cubre toda la tarjeta para que sea un único objetivo accesible */}
        <button type="button" onClick={() => onOpen(news)} className="text-left after:absolute after:inset-0 focus-visible:outline-none cursor-pointer">
          {news.title}
        </button>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-fg-muted">{news.excerpt}</p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-fg-muted mt-5">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" /> {formatDate(news.publishedAt)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {news.readTime}
          </span>
        </span>
        <ArrowRight className="h-4 w-4 text-ceis-primary transition-transform group-hover:translate-x-0.5" />
      </div>
    </div>
  </article>
);

export default NewsCard;
