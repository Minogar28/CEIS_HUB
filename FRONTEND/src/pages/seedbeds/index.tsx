import React from 'react';
import { FlaskConical, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ContentList } from '@/components/ui/ContentRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { ViewSwitch } from '@/components/ui/ViewSwitch';
import { useSiteSection } from '@/hooks/useSiteModules';
import { useStoredChoice } from '@/hooks/useStoredChoice';
import type { ResearchLine } from '@/types/seedbeds.types';
import { useSeedbeds } from './hooks/useSeedbeds';
import { useCatalogNames } from '@/hooks/useCatalogs';
import { SeedbedRow } from './components/SeedbedRow';
import { SeedbedsGrid } from './components/SeedbedsGrid';

const VIEWS = ['grid', 'list'] as const;

export const Seedbeds: React.FC = () => {
  const { list, activeLine } = useSeedbeds();
  const lineFilters = ['all', ...useCatalogNames('research_lines')];
  const header = useSiteSection('seedbeds', 'header');
  const [view, setView] = useStoredChoice('ceis_view_seedbeds', VIEWS, 'grid');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader title={header?.title} description={header?.subtitle} />

      <div className="space-y-4 border-b border-border pb-5">
        <div className="flex items-center justify-between gap-3">
          <div className="w-full max-w-lg">
            <Input
              aria-label="Buscar semilleros"
              placeholder="Buscar semilleros por nombre, sigla o tema…"
              leftIcon={<Search className="w-4 h-4" />}
              value={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
            />
          </div>
          <ViewSwitch views={VIEWS} value={view} onChange={setView} />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Línea de investigación">
          {lineFilters.map((line) => (
            <FilterChip key={line} selected={activeLine === line} onClick={() => list.setParams({ researchLine: line as ResearchLine | 'all' })}>
              {line === 'all' ? 'Todas las líneas' : line}
            </FilterChip>
          ))}
        </div>
      </div>

      {list.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : list.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FlaskConical className="w-6 h-6" />}
            title="No encontramos semilleros"
            description="Prueba con otro término de búsqueda o cambia la línea de investigación."
          />
        </Card>
      ) : (
        <>
          {view === 'list' ? (
            <ContentList>
              {list.items.map((seedbed) => (
                <SeedbedRow key={seedbed.id} seedbed={seedbed} />
              ))}
            </ContentList>
          ) : (
            <SeedbedsGrid seedbeds={list.items} />
          )}
          <Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />
        </>
      )}
    </div>
  );
};

export default Seedbeds;
