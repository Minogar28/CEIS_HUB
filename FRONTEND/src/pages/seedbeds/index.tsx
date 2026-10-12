import React from 'react';
import { FlaskConical, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ResearchLine } from '@/types/seedbeds.types';
import { useSeedbeds } from './hooks/useSeedbeds';
import { RESEARCH_LINE_FILTERS } from './helpers/seedbeds';
import { SeedbedCard } from './components/SeedbedCard';

export const Seedbeds: React.FC = () => {
  const { list, activeLine } = useSeedbeds();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ceis-primary/10 text-ceis-primary text-xs font-semibold">
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Investigación Formativa</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">
          Semilleros de Investigación
        </h1>
        <p className="text-fg-muted text-sm sm:text-base max-w-2xl">
          Grupos de estudiantes que investigan junto a docentes tutores del programa de Ingeniería
          de Sistemas. Conoce sus líneas de trabajo y postúlate al que se ajuste a tus intereses.
        </p>
      </div>

      {/* Filtros */}
      <div className="space-y-4 border-b border-border pb-5">
        <Input
          placeholder="Buscar semilleros por nombre, sigla o tema…"
          leftIcon={<Search className="w-4 h-4" />}
          defaultValue={list.params.search ?? ''}
          onChange={(e) => list.setParams({ search: e.target.value })}
          className="max-w-lg"
        />

        <div className="flex flex-wrap gap-2">
          {RESEARCH_LINE_FILTERS.map((line) => (
            <button
              key={line}
              type="button"
              onClick={() => list.setParams({ researchLine: line as ResearchLine | 'all' })}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeLine === line
                  ? 'bg-ceis-primary text-white shadow-sm'
                  : 'bg-surface-3 text-fg-muted hover:text-fg'
              }`}
            >
              {line === 'all' ? 'Todas las líneas' : line}
            </button>
          ))}
        </div>
      </div>

      {/* Listado */}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {list.items.map((seedbed) => (
              <SeedbedCard key={seedbed.id} seedbed={seedbed} />
            ))}
          </div>

          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onPageChange={list.setPage}
          />
        </>
      )}
    </div>
  );
};

export default Seedbeds;
