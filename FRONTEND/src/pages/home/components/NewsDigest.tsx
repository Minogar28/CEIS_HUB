import React from 'react';
import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';
import { GlowCard } from '@/components/effects/GlowCard';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { Button } from '@/components/ui/Button';
import { detailPath } from '@/helpers/contentDetail';
import { mediaUrl } from '@/helpers/media';
import { cn, formatDate } from '@/helpers/utils';
import { useReactionsFor } from '@/hooks/useReactions';
import { ROUTES } from '@/routes/routes';
import type { NewsArticle } from '@/types/news.types';
import type { SiteSection } from '@/types/site.types';
import { SectionHeading, SectionNotice, SectionSkeleton, textLinkClass } from './SectionHeading';

const titleClass =
  'block rounded font-semibold leading-snug text-fg text-pretty underline-offset-4 decoration-border-strong hover:underline after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary';

const Meta: React.FC<{ news: NewsArticle }> = ({ news }) => (
  <p className="mt-1 text-sm text-fg-muted">
    <span className="font-medium text-ceis-primary dark:text-ceis-secondary">{news.category}</span> · {formatDate(news.publishedAt)}
  </p>
);

export interface NewsDigestProps {
  section: SiteSection;
  news: NewsArticle[];
  isLoading?: boolean;
  hasError?: boolean;
  onRetry: () => void;
}

/** La más reciente va de principal, con su imagen; las demás, en lista compacta. */
export const NewsDigest: React.FC<NewsDigestProps> = ({ section, news, isLoading, hasError, onRetry }) => {
  useReactionsFor('news', news.map((n) => n.id));
  const [lead, ...rest] = news;

  const body = () => {
    if (isLoading) return <SectionSkeleton rows={3} />;
    if (hasError) {
      return (
        <SectionNotice message="No pudimos cargar las noticias.">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        </SectionNotice>
      );
    }
    if (!lead) {
      return (
        <SectionNotice message="Aún no hay noticias publicadas.">
          <Link to={ROUTES.calendar} className={textLinkClass}>
            Abrir el calendario
          </Link>
          <Link to={ROUTES.contact} className={textLinkClass}>
            Escribir al CEIS
          </Link>
        </SectionNotice>
      );
    }
    return (
      <ul className="mt-5 space-y-3">
        <li>
          <GlowCard>
            <div className="relative flex flex-col-reverse gap-4 p-4 sm:flex-row">
            <div className="min-w-0 flex-1">
              <Link to={detailPath(ROUTES.news, lead)} className={cn(titleClass, 'text-xl')}>
                {lead.title}
              </Link>
              <Meta news={lead} />
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-fg-muted">{lead.excerpt}</p>
              <div className="mt-2 flex justify-end">
                <ReactionHeart type="news" id={lead.id} title={lead.title} />
              </div>
            </div>
            <div className="flex aspect-[16/9] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ceis-dark text-white sm:aspect-square sm:w-40">
              {lead.imageUrl ? (
                <img src={mediaUrl(lead.imageUrl)} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <Newspaper className="h-10 w-10 opacity-60" aria-hidden />
              )}
            </div>
            </div>
          </GlowCard>
        </li>
        {rest.map((item) => (
          <li key={item.id}>
            <GlowCard>
              <div className="relative flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <Link to={detailPath(ROUTES.news, item)} className={cn(titleClass, 'text-base')}>
                  {item.title}
                </Link>
                <Meta news={item} />
              </div>
              <ReactionHeart type="news" id={item.id} title={item.title} />
              </div>
            </GlowCard>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <section>
      <SectionHeading title={section.title} to={ROUTES.news} linkLabel="Ver todas" />
      {body()}
    </section>
  );
};
