import { Calendar, Clock, ExternalLink, Link2, Share2 } from 'lucide-react';
import { AttachmentList } from '@/components/media/AttachmentList';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ReactionHeart } from '@/components/reactions/ReactionHeart';
import { useReactionsFor } from '@/hooks/useReactions';
import { mediaUrl } from '@/helpers/media';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle } from '@/types/news.types';

interface NewsArticleModalProps {
  article: NewsArticle;
  onClose: () => void;
  onShare: (article: NewsArticle) => void;
}

/** Lectura completa de un comunicado: portada, autor, cuerpo, enlaces y documentos. */
export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({ article, onClose, onShare }) => {
  useReactionsFor('news', [article.id]);
  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={article.title}
      footer={
        <>
          <ReactionHeart type="news" id={article.id} title={article.title} size={18} className="mr-auto" />
          <Button variant="ghost" size="sm" leftIcon={<Share2 className="w-4 h-4" />} onClick={() => onShare(article)}>
            Compartir
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {article.imageUrl && (
          <img
            src={mediaUrl(article.imageUrl)}
            alt=""
            className="w-full aspect-[16/8] object-cover rounded-xl border border-border"
          />
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-fg-muted">
          <Badge variant="primary">{article.category}</Badge>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> {formatDate(article.publishedAt)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {article.readTime} de lectura
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Avatar name={article.author.name} src={article.author.avatar} size="sm" />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-fg">{article.author.name}</p>
            {article.author.role && <p className="text-xs text-fg-muted">{article.author.role}</p>}
          </div>
        </div>

        <p className="text-base font-medium leading-relaxed text-fg">{article.excerpt}</p>
        <div className="max-w-[68ch] whitespace-pre-line text-sm leading-7 text-fg">{article.content}</div>

        {article.links && article.links.length > 0 && (
          <section className="space-y-2.5 border-t border-border pt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
              <Link2 className="h-4 w-4 text-fg-muted" /> Enlaces
            </h3>
            <ul className="flex flex-col gap-2">
              {article.links.map((lnk) => (
                <li key={`${lnk.label}-${lnk.url}`}>
                  <a
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-ceis-primary hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> {lnk.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="border-t border-border pt-4 empty:hidden">
          <AttachmentList entity="news" entityId={article.id} />
        </div>
      </div>
    </Modal>
  );
};
