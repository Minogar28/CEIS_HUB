import React from 'react';
import { Newspaper, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CardGridState } from '@/components/ui/CardGridState';
import { ContentList } from '@/components/ui/ContentRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { HeroCarousel } from '@/components/ui/HeroCarousel';
import { Pagination } from '@/components/ui/Pagination';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ViewSwitch } from '@/components/ui/ViewSwitch';
import { useSiteSection } from '@/hooks/useSiteModules';
import { useStoredChoice } from '@/hooks/useStoredChoice';
import { scrollToTop } from '@/helpers/utils';
import { ContentCalendar } from '@/pages/calendar/components/ContentCalendar';
import { useNews } from './hooks/useNews';
import { useCatalogNames } from '@/hooks/useCatalogs';
import { ALL_NEWS_CATEGORIES } from './helpers/news';
import { shareArticle } from './helpers/share';
import { NewsArticleModal } from './components/NewsArticleModal';
import { NewsGrid } from './components/NewsGrid';
import { NewsRow } from './components/NewsRow';

const VIEWS = ['grid', 'list', 'calendar'] as const;

export const News: React.FC = () => {
  const n = useNews();
  const categories = [ALL_NEWS_CATEGORIES, ...useCatalogNames('news_categories')];
  const header = useSiteSection('news', 'header');
  const [view, setView] = useStoredChoice('ceis_view_news', VIEWS, 'grid');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader title={header?.title} description={header?.subtitle} />

      {n.heroSlides.length > 0 && <HeroCarousel slides={n.heroSlides} label="Noticias destacadas" />}

      <div className="space-y-4">
        <div className="flex gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" />
            <input
              type="text"
              placeholder="Buscar por tema, palabra clave o etiqueta..."
              value={n.searchTerm}
              onChange={(e) => n.setSearchTerm(e.target.value)}
              aria-label="Buscar noticias"
              className="w-full rounded-xl bg-surface border border-border pl-10 pr-10 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-4 focus:ring-ceis-primary/15 focus:border-ceis-primary"
            />
            {n.searchTerm && (
              <button
                type="button"
                onClick={() => n.setSearchTerm('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <ViewSwitch views={VIEWS} value={view} onChange={setView} />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="group" aria-label="Categoría">
          {categories.map((cat) => (
            <FilterChip key={cat} selected={n.selectedCategory === cat} onClick={() => n.setSelectedCategory(cat)}>
              {cat}
            </FilterChip>
          ))}
        </div>
      </div>

      {view === 'calendar' ? (
        <ContentCalendar kinds={['news']} newsCategory={n.selectedCategory} search={n.searchTerm} />
      ) : (
        <CardGridState isLoading={n.isLoading} error={n.error} onRetry={n.reload}>
          {n.news.length > 0 ? (
            <div className="space-y-6">
              {view === 'list' ? (
                <ContentList>
                  {n.news.map((news) => (
                    <NewsRow key={news.id} news={news} onOpen={n.setActiveArticle} />
                  ))}
                </ContentList>
              ) : (
                <NewsGrid articles={n.news} onOpen={n.setActiveArticle} />
              )}
              <Pagination
                page={n.page}
                totalPages={n.totalPages}
                total={n.total}
                onPageChange={(p) => {
                  n.setPage(p);
                  scrollToTop();
                }}
              />
            </div>
          ) : (
            <EmptyState
              icon={<Newspaper className="w-6 h-6" />}
              title="No se encontraron comunicados"
              description="No hay noticias que coincidan con los filtros o la búsqueda."
              action={
                <Button variant="outline" size="sm" onClick={n.clearFilters}>
                  Limpiar filtros
                </Button>
              }
            />
          )}
        </CardGridState>
      )}

      {n.activeArticle && (
        <NewsArticleModal article={n.activeArticle} onClose={() => n.setActiveArticle(null)} onShare={shareArticle} />
      )}
    </div>
  );
};

export default News;
