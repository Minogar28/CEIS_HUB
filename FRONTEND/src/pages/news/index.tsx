import React from 'react';
import { CardGridState } from '@/components/ui/CardGridState';
import { Newspaper, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { useClientPagination } from '@/hooks/useClientPagination';
import { HeroCarousel } from '@/components/ui/HeroCarousel';
import { useNews } from './hooks/useNews';
import { NEWS_CATEGORIES } from './helpers/news';
import { NewsArticleModal } from './components/NewsArticleModal';
import { NewsCard } from './components/NewsCard';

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
  const pagination = useClientPagination(filteredNews, 9, `${searchTerm}|${selectedCategory}`);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader
        title="Noticias y comunicados"
        description="Decisiones del comité curricular, convocatorias de monitorías, fechas del SIA y pronunciamientos oficiales del Consejo Estudiantil."
      />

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
              aria-label="Buscar noticias"
              className="w-full rounded-xl bg-surface border border-border pl-10 pr-4 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-4 focus:ring-ceis-primary/15 focus:border-ceis-primary"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg-muted cursor-pointer"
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
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagination.pageItems.map((news) => (
                <NewsCard key={news.id} news={news} onOpen={setActiveArticle} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(p) => {
                pagination.setPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        ) : (
          <EmptyState
            icon={<Newspaper className="w-6 h-6" />}
            title="No se encontraron comunicados"
            description="No hay noticias que coincidan con los filtros o la búsqueda."
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            }
          />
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
