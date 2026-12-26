import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { BarList } from '@/components/charts/BarList';
import { LineChart } from '@/components/charts/LineChart';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { FilterMenu } from '@/components/ui/FilterMenu';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { useClientPagination } from '@/hooks/useClientPagination';
import { cn, formatDate, formatDateRange, parseDate } from '@/helpers/utils';
import { PageHeader } from '@/layouts/PageHeader';
import type { AnalyticsSummary } from '@/types/analytics.types';
import { useAnalytics } from './hooks/useAnalytics';
import { lastDays, METRICS, VISIT_MODULE_LABELS, type Metric } from './helpers/analytics';

type Day = AnalyticsSummary['daily'][number];

const PRESETS = [7, 30, 90];
const shortDay = (day: string) => parseDate(day).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

const COLUMNS: Column<Day>[] = [
  { key: 'date', header: 'Fecha', render: (d) => formatDate(d.date) },
  { key: 'views', header: 'Visitas', numeric: true, render: (d) => <span className="tabular-nums">{d.views.toLocaleString('es-CO')}</span> },
  { key: 'sessions', header: 'Sesiones', numeric: true, render: (d) => <span className="tabular-nums">{d.sessions.toLocaleString('es-CO')}</span> },
];

const Report: React.FC<{ data: AnalyticsSummary; metric: Metric; unit: string }> = ({ data, metric, unit }) => {
  const newestFirst = [...data.daily].reverse();
  const pagination = useClientPagination(newestFirst, 10, `${data.from}|${data.to}`);
  const byValue = <T extends Record<Metric, number>>(rows: T[]) => [...rows].sort((a, b) => b[metric] - a[metric]);

  return (
    <>
      <Card className="p-5 sm:p-6">
        <h3 className="mb-4 text-sm font-bold text-fg">{METRICS.find((m) => m.key === metric)!.label} por día</h3>
        <LineChart
          points={data.daily.map((d) => ({ label: shortDay(d.date), value: d[metric] }))}
          unit={unit}
          summary={`${data.totals[metric]} ${unit} del ${formatDateRange(data.from, data.to)}. El detalle por día está en la tabla.`}
        />
      </Card>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-bold text-fg">Por módulo</h3>
          <BarList unit={unit} items={byValue(data.modules).map((m) => ({ key: m.module, label: VISIT_MODULE_LABELS[m.module], value: m[metric] }))} />
        </Card>
        <Card className="p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-bold text-fg">Por tipo de usuario</h3>
          <BarList unit={unit} items={byValue(data.roles).map((r) => ({ key: r.role, label: r.label, value: r[metric] }))} />
        </Card>
      </div>
      <DataTable
        label="Visitas por día"
        columns={COLUMNS}
        data={pagination.pageItems}
        rowKey={(d) => d.date}
        footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
      />
    </>
  );
};

/** Visitas del sitio por módulo, tipo de usuario y fecha. */
export const Analytics: React.FC = () => {
  const a = useAnalytics();
  const isPreset = (days: number) => {
    const preset = lastDays(days);
    return preset.from === a.range.from && preset.to === a.range.to;
  };

  return (
    <>
      <PageHeader
        title="Analítica"
        description="Visitas del sitio. No se guardan direcciones IP ni quién visitó cada página: solo totales por día."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Periodo">
        {PRESETS.map((days) => (
          <FilterChip key={days} selected={isPreset(days)} onClick={() => a.setDays(days)}>
            Últimos {days} días
          </FilterChip>
        ))}
        <FilterMenu
          className="ml-auto"
          filters={[
            { key: 'from', type: 'date', label: 'Desde', value: a.range.from, onChange: a.setFrom, required: true },
            { key: 'to', type: 'date', label: 'Hasta', value: a.range.to, onChange: a.setTo, required: true },
          ]}
        />
      </div>

      {a.error ? (
        <Card>
          <EmptyState
            icon={<AlertTriangle className="h-6 w-6" />}
            title="No pudimos cargar las visitas"
            description={a.error.message}
            action={<Button variant="outline" size="sm" onClick={a.reload}>Reintentar</Button>}
          />
        </Card>
      ) : !a.data ? (
        <div className="space-y-4" aria-busy>
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <div className={cn('space-y-4 transition-opacity', a.isLoading && 'opacity-60')} aria-busy={a.isLoading}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" role="group" aria-label="Métrica">
            {METRICS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={a.metric === key}
                onClick={() => a.setMetric(key)}
                className={cn(
                  'rounded-2xl border bg-surface p-5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
                  a.metric === key ? 'border-ceis-primary' : 'border-border hover:border-border-strong'
                )}
              >
                <span className="block text-sm text-fg-muted">{label}</span>
                <span className="mt-1 block text-3xl font-semibold text-fg">{a.data!.totals[key].toLocaleString('es-CO')}</span>
              </button>
            ))}
          </div>
          {a.data.totals.views === 0 ? (
            <Card>
              <EmptyState title="Sin visitas en este periodo" description="Los datos empiezan a aparecer en cuanto alguien entra al sitio." />
            </Card>
          ) : (
            <Report data={a.data} metric={a.metric} unit={a.unit} />
          )}
        </div>
      )}
    </>
  );
};

export default Analytics;
