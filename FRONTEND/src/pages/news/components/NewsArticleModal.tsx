import { ExternalLink, Share2, X } from 'lucide-react';
import { formatDate } from '@/helpers/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { NewsArticle } from '@/types/news.types';

interface NewsArticleModalProps {
  article: NewsArticle;
  onClose: () => void;
  onShare: (article: NewsArticle) => void;
}

/** Modal de lectura completa de un comunicado. */
export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({
  article,
  onClose,
  onShare,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
    <div className="bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-border max-h-[90vh] flex flex-col overflow-hidden">
      {/* Modal Header */}
      <div className="p-6 border-b border-border flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="primary">{article.category}</Badge>
          <h2 className="text-lg sm:text-xl font-bold text-fg leading-snug">{article.title}</h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-fg-subtle">
            <span>📅 {formatDate(article.publishedAt)}</span>
            <span>⏱️ {article.readTime} de lectura</span>
            <span>
              ✍️ {article.author.name} ({article.author.role})
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full text-fg-subtle hover:text-fg hover:bg-surface-3 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Modal Body */}
      <div className="p-6 overflow-y-auto space-y-4 text-sm text-fg leading-relaxed whitespace-pre-line">
        <p className="font-medium text-fg text-base leading-relaxed bg-surface-2 p-4 rounded-2xl border border-border">
          {article.excerpt}
        </p>

        <div>{article.content}</div>

        {/* Links adicionales si existen */}
        {article.links && article.links.length > 0 && (
          <div className="pt-4 border-t border-border space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-fg-muted">
              Enlaces y Documentos Adjuntos
            </h4>
            <div className="flex flex-col gap-2">
              {article.links.map((lnk) => (
                <a
                  key={lnk.label}
                  href={lnk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-ceis-primary hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {lnk.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal Footer */}
      <div className="p-4 bg-surface-2 border-t border-border flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Share2 className="w-4 h-4" />}
          onClick={() => onShare(article)}
        >
          Compartir
        </Button>
        <Button variant="primary" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  </div>
);
