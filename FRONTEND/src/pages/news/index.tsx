import React from 'react';
import { CardGridState } from '@/components/ui/CardGridState';
import { formatDate } from '@/helpers/utils';
import { ArrowRight, Calendar, Clock, Newspaper, Search, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { HeroCarousel } from '@/components/ui/HeroCarousel';
import { useNews } from './hooks/useNews';
import { NEWS_CATEGORIES } from './helpers/news';
import { NewsArticleModal } from './components/NewsArticleModal';

export const News: React.FC = () => {
  const {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    activeArticle,
    setActiveArticle,
    filteredNews,
    isLoading,
    error,
    reload,
    heroSlides,
    share,
    clearFilters,
  } = useNews();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ceis-primary/10 text-ceis-primary text-xs font-semibold">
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
              className="w-full rounded-2xl bg-surface border border-border pl-10 pr-4 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-4 focus:ring-ceis-primary/15 focus:border-ceis-primary"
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
            Mostrando <strong>{filteredNews.length}</strong>{' '}
            {filteredNews.length === 1 ? 'noticia' : 'noticias'}
          </span>
        </div>

        {/* Chips de Categorías */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {NEWS_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-ceis-primary text-white shadow-md shadow-ceis-primary/25'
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
      <CardGridState isLoading={isLoading} error={error} onRetry={reload}>
        {filteredNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((news) => (
              <Card
                key={news.id}
                className="flex flex-col justify-between hover:border-ceis-primary/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
                onClick={() => setActiveArticle(news)}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">{news.category}</Badge>
                    <span className="text-[11px] text-fg-subtle flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3" /> {news.readTime}
                    </span>
                  </div>

                  <h3 className="font-bold text-fg text-base group-hover:text-ceis-primary transition-colors leading-snug">
                    {news.title}
                  </h3>

                  <p className="text-xs text-fg-muted leading-relaxed line-clamp-3">{news.excerpt}</p>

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
                    <Calendar className="w-3.5 h-3.5" /> {formatDate(news.publishedAt)}
                  </span>
                  <span className="font-semibold text-ceis-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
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
            <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
              Limpiar Filtros
            </Button>
          </div>
        )}
      </CardGridState>

      {/* Modal de Lectura Completa */}
      {activeArticle && (
        <NewsArticleModal
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
          onShare={share}
        />
      )}
    </div>
  );
};

export default News;
