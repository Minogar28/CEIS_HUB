import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, FlaskConical, MapPin, Search, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { listSeedbeds, type ListSeedbedsParams } from '@/services/seedbedService';
import { buildPath, ROUTES } from '@/routes/routes';
import {
  RESEARCH_LINES,
  SEEDBED_STATUS_LABEL,
  type ResearchLine,
  type Seedbed,
  type SeedbedStatus,
} from '@/types/seedbed.types';

const STATUS_VARIANT: Record<SeedbedStatus, 'success' | 'warning' | 'secondary'> = {
  activo: 'success',
  en_formacion: 'warning',
  inactivo: 'secondary',
};

export const Seedbeds: React.FC = () => {
  const list = usePaginatedList<Seedbed, ListSeedbedsParams>(listSeedbeds, {
    limit: 9,
    sortBy: 'name',
    sortDir: 'asc',
    researchLine: 'all',
  });

  const activeLine = list.params.researchLine ?? 'all';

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
          {(['all', ...RESEARCH_LINES] as const).map((line) => (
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
              <Link
                key={seedbed.id}
                to={buildPath(ROUTES.seedbedDetail, { slug: seedbed.slug })}
                className="group"
              >
                <Card className="p-6 h-full flex flex-col hover:border-ceis-primary/40 hover:-translate-y-0.5 transition-all">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1c8793] to-[#4677ea] flex items-center justify-center text-white shadow-md shrink-0 overflow-hidden">
                      {seedbed.logoUrl ? (
                        <img
                          src={seedbed.logoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FlaskConical className="w-6 h-6" />
                      )}
                    </div>
                    <Badge variant={STATUS_VARIANT[seedbed.status]}>
                      {SEEDBED_STATUS_LABEL[seedbed.status]}
                    </Badge>
                  </div>

                  <Badge variant="primary" className="self-start mb-2.5">
                    {seedbed.researchLine}
                  </Badge>

                  <h2 className="text-base font-bold text-fg leading-snug group-hover:text-ceis-primary transition-colors">
                    {seedbed.acronym}
                  </h2>
                  <p className="text-xs text-fg-muted mt-0.5 line-clamp-1">{seedbed.name}</p>

                  <p className="text-sm text-fg-muted mt-3 line-clamp-3 flex-1">
                    {seedbed.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-border space-y-1.5 text-xs text-fg-muted">
                    <p className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      {seedbed.members.length} integrante(s)
                      {seedbed.capacity !== null && ` · ${seedbed.capacity} cupos`}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{seedbed.meetingSchedule}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{seedbed.meetingPlace}</span>
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-ceis-primary">
                    Ver detalle y postularme
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Card>
              </Link>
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
