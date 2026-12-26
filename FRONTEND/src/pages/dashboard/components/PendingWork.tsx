import React from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import { GlowCard } from '@/components/effects/GlowCard';
import { buttonClasses } from '@/components/ui/buttonStyles';
import type { summarizeDashboard } from '../helpers/dashboard';

type Summary = ReturnType<typeof summarizeDashboard>;

/** Lo que espera una acción, arriba de todo y nombrado con su verbo. */
export const PendingWork: React.FC<Pick<Summary, 'pending' | 'upToDate'>> = ({ pending, upToDate }) => {
  if (pending.length === 0 && upToDate.length === 0) return null;
  return (
    <section aria-labelledby="por-atender" className="space-y-3">
      <h3 id="por-atender" className="text-base font-bold text-fg">
        Por atender
      </h3>
      {pending.length > 0 && (
        <GlowCard>
          <ul className="divide-y divide-border">
            {pending.map((item, i) => (
              <li key={item.key} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
                <p className="flex flex-1 items-center gap-4">
                  <span className="min-w-12 text-center text-4xl font-bold leading-none tabular-nums text-ceis-dark dark:text-ceis-secondary">
                    {item.count}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-fg">{item.label}</span>
                    <span className="block text-sm text-fg-muted">{item.hint}</span>
                  </span>
                </p>
                <Link to={item.to} className={buttonClasses({ variant: i === 0 ? 'primary' : 'outline', size: 'md', className: 'shrink-0' })}>
                  {item.action}
                </Link>
              </li>
            ))}
          </ul>
        </GlowCard>
      )}
      {upToDate.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
          <CircleCheck className="h-4 w-4 shrink-0 text-ceis-primary dark:text-ceis-secondary" aria-hidden />
          Al día:
          {upToDate.map((item, i) => (
            <Link key={item.key} to={item.to} className="inline-flex min-h-6 items-center rounded font-medium text-fg underline decoration-border-strong underline-offset-4 hover:decoration-ceis-primary">
              {item.done}
              {i < upToDate.length - 1 ? ',' : ''}
            </Link>
          ))}
        </p>
      )}
    </section>
  );
};
