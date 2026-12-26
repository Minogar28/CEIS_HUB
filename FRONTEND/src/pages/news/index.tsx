import { getNews } from '@/services/news.service';
import { ROUTES } from '@/routes/routes';
import { useContentDetail } from '@/hooks/useContentDetail';
import { DetailNotice } from '@/components/ui/DetailNotice';
import React from 'react';
import { Newspaper } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CardGridState } from '@/components/ui/CardGridState';
import { ContentList } from '@/components/ui/ContentRow';
import { EmptyState } from '@/components/ui/EmptyState';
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
import { TableToolbar } from '@/components/ui/TableToolbar';

const VIEWS = ['grid', 'list', 'calendar'] as const;

export const News: React.FC = () => {
  const n = useNews();
  const detail = useContentDetail(ROUTES.news, n.news, getNews);
  const categories = useCatalogNames('news_categories');
  const header = useSiteSection('news', 'header');
  const [view, setView] = useStoredChoice('ceis_view_news', VIEWS, 'grid');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader title={header?.title} description={header?.subtitle} />

      <DetailNotice status={detail.status} subject="ese comunicado" onRetry={detail.retry} onDismiss={detail.close} />

      {n.heroSlides.length > 0 && <HeroCarousel slides={n.heroSlides} label="Noticias destacadas" compact />}

      <TableToolbar
        search={{
          value: n.searchTerm,
          onChange: n.setSearchTerm,
          placeholder: 'Buscar por tema, palabra clave o etiqueta...',
          label: 'Buscar noticias',
        }}
        filters={[
          {
            key: 'category',
            label: 'Categoría',
            value: n.selectedCategory === ALL_NEWS_CATEGORIES ? 'all' : n.selectedCategory,
            onChange: (v) => n.setSelectedCategory(v === 'all' ? ALL_NEWS_CATEGORIES : v),
            options: [{ value: 'all', label: 'Todas las categorías' }, ...categories.map((c) => ({ value: c, label: c }))],
          },
        ]}
      >
        <ViewSwitch views={VIEWS} value={view} onChange={setView} />
      </TableToolbar>

      {view === 'calendar' ? (
        <ContentCalendar kinds={['news']} newsCategory={n.selectedCategory} search={n.searchTerm} />
      ) : (
        <CardGridState isLoading={n.isLoading} error={n.error} onRetry={n.reload}>
          {n.news.length > 0 ? (
            <div className="space-y-6">
              {view === 'list' ? (
                <ContentList>
                  {n.news.map((news) => (
                    <NewsRow key={news.id} news={news} />
                  ))}
                </ContentList>
              ) : (
                <NewsGrid articles={n.news} />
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

      {detail.item && <NewsArticleModal article={detail.item} onClose={detail.close} onShare={shareArticle} />}
    </div>
  );
};

export default News;
