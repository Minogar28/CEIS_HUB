import { useState } from 'react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getAnalyticsSummary } from '@/services/analytics.service';
import { lastDays, METRICS, type Metric } from '../helpers/analytics';

/** Rango y métrica elegidos + resumen de visitas. */
export function useAnalytics() {
  const [range, setRange] = useState(() => lastDays(30));
  const [metric, setMetric] = useState<Metric>('views');
  const resource = useAsyncResource(() => getAnalyticsSummary(range), [range.from, range.to]);

  return {
    ...resource,
    range,
    /** Vaciar una fecha vuelve a los últimos 30 días. */
    setFrom: (from: string) => setRange((r) => (from ? { ...r, from } : lastDays(30))),
    setTo: (to: string) => setRange((r) => (to ? { ...r, to } : lastDays(30))),
    setDays: (days: number) => setRange(lastDays(days)),
    metric,
    setMetric,
    unit: METRICS.find((m) => m.key === metric)!.unit,
  };
}
