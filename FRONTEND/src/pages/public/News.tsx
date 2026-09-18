import React, { useMemo, useState } from 'react';
import {
  Search,
  Newspaper,
  Calendar,
  Clock,
  ArrowRight,
  X,
  Share2,
  ExternalLink,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { HeroCarousel, newsToHeroSlide, type HeroSlide } from '@/components/ui/HeroCarousel';
import { MOCK_NEWS } from '@/data/mockNewsData';
import type { NewsArticle, NewsCategory } from '@/types/news.types';

export const News: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('Todas');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const categories: NewsCategory[] = [
    'Todas',
    'Académico',
    'CEIS',
    'Convocatorias',
    'Facultad',
    'Investigación',
  ];

  const filteredNews = MOCK_NEWS.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Todas' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const heroSlides = useMemo<HeroSlide[]>(() => {
    const featured = MOCK_NEWS.filter((item) => item.isFeatured);
    const rest = MOCK_NEWS.filter((item) => !item.isFeatured);
    const highlighted = [...featured, ...rest].slice(0, 3);

    return highlighted.map((article) =>
      newsToHeroSlide(
        article,
        {
          label: 'Leer Comunicado Completo',
          onClick: () => setActiveArticle(article),
          variant: 'solid',
          icon: <ArrowRight className="w-4 h-4" />,
        },
        'Boletín Oficial de Ingeniería de Sistemas'
      )
    );
  }, [setActiveArticle]);

  const handleShare = (article: NewsArticle) => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.excerpt,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('¡Enlace copiado al portapapeles!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c8793]/10 text-[#1c8793] text-xs font-semibold">
          <Newspaper className="w-3.5 h-3.5" />
          <span>Boletín Oficial de Ingeniería de Sistemas</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">
          Noticias y Comunicados
        </h1>
        <p className="text-fg-muted text-sm sm:text-base max-w-2xl">
          Mantente al día con las decisiones del comité curricular, convocatorias de monitorías,
          fechas límite del SIA y pronunciamientos oficiales del Consejo Estudiantil.
        </p>
      </div>

      {/* Carrusel de Noticias Destacadas (si no hay búsqueda ni filtro activos) */}
      {!searchTerm && selectedCategory === 'Todas' && heroSlides.length > 0 && (
        <HeroCarousel slides={heroSlides} label="Noticias destacadas" />
      )}

      {/* Controles: Buscador y Filtros */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Barra de Búsqueda */}
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" />
            <input
              type="text"
              placeholder="Buscar por tema, palabra clave o etiqueta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl bg-surface border border-border pl-10 pr-4 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-4 focus:ring-[#1c8793]/15 focus:border-[#1c8793]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="text-xs text-fg-muted font-medium self-end sm:self-center">
            Mostrando <strong>{filteredNews.length}</strong> {filteredNews.length === 1 ? 'noticia' : 'noticias'}
          </span>
        </div>

        {/* Chips de Categorías */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#1c8793] text-white shadow-md shadow-[#1c8793]/25'
                    : 'bg-surface text-fg-muted hover:bg-surface-3 border border-border/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid de Noticias */}
      {filteredNews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((news) => (
            <Card
              key={news.id}
              className="flex flex-col justify-between hover:border-[#1c8793]/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
              onClick={() => setActiveArticle(news)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="primary">{news.category}</Badge>
                  <span className="text-[11px] text-fg-subtle flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3" /> {news.readTime}
                  </span>
                </div>

                <h3 className="font-bold text-fg text-base group-hover:text-[#1c8793] transition-colors leading-snug">
                  {news.title}
                </h3>

                <p className="text-xs text-fg-muted leading-relaxed line-clamp-3">
                  {news.excerpt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {news.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-[10px] text-fg-muted bg-surface-3 px-2 py-0.5 rounded-md"
                    >
                      <Tag className="w-2.5 h-2.5 text-fg-subtle" /> {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs text-fg-subtle">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {news.date}
                </span>
                <span className="font-semibold text-[#1c8793] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Leer más <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface rounded-3xl border border-border p-8">
          <Newspaper className="w-12 h-12 text-fg-subtle mx-auto mb-3" />
          <h3 className="font-bold text-fg text-base">No se encontraron comunicados</h3>
          <p className="text-xs text-fg-muted mt-1 max-w-sm mx-auto">
            No hay noticias que coincidan con los filtros seleccionados o el término de búsqueda.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('Todas');
            }}
            className="mt-4"
          >
            Limpiar Filtros
          </Button>
        </div>
      )}

      {/* Modal de Lectura Completa */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-border max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-border flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <Badge variant="primary">{activeArticle.category}</Badge>
                <h2 className="text-lg sm:text-xl font-bold text-fg leading-snug">
                  {activeArticle.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-fg-subtle">
                  <span>📅 {activeArticle.date}</span>
                  <span>⏱️ {activeArticle.readTime} de lectura</span>
                  <span>✍️ {activeArticle.author.name} ({activeArticle.author.role})</span>
                </div>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-1.5 rounded-full text-fg-subtle hover:text-fg hover:bg-surface-3 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-sm text-fg leading-relaxed whitespace-pre-line">
              <p className="font-medium text-fg text-base leading-relaxed bg-surface-2 p-4 rounded-2xl border border-border">
                {activeArticle.excerpt}
              </p>

              <div>{activeArticle.content}</div>

              {/* Links adicionales si existen */}
              {activeArticle.links && activeArticle.links.length > 0 && (
                <div className="pt-4 border-t border-border space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-fg-muted">
                    Enlaces y Documentos Adjuntos
                  </h4>
                  <div className="flex flex-col gap-2">
                    {activeArticle.links.map((lnk) => (
                      <a
                        key={lnk.label}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#1c8793] hover:underline"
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
                onClick={() => handleShare(activeArticle)}
              >
                Compartir
              </Button>
              <Button variant="primary" size="sm" onClick={() => setActiveArticle(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;
