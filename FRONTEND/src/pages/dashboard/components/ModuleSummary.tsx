import React from 'react';
import { Link } from 'react-router-dom';
import { GlowCard } from '@/components/effects/GlowCard';
import type { summarizeDashboard } from '../helpers/dashboard';

const format = new Intl.NumberFormat('es-CO');

/** El resto de contadores: una fila por módulo, agrupadas como el menú lateral. */
export const ModuleSummary: React.FC<{ groups: ReturnType<typeof summarizeDashboard>['groups'] }> = ({ groups }) => {
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby="resumen" className="space-y-3">
      <h3 id="resumen" className="text-base font-bold text-fg">
        Resumen
      </h3>
      <GlowCard>
        <div className="columns-1 gap-x-8 px-5 pt-5 sm:columns-2 xl:columns-3">
          {groups.map((group) => (
            <div key={group.section} className="mb-5 break-inside-avoid">
              <h4 className="border-b border-border-strong pb-2 text-sm font-semibold text-fg-muted">{group.section}</h4>
              <ul className="divide-y divide-border">
                {group.items.map((item) => (
                  <li key={item.key}>
                    <Link
                      to={item.to}
                      title={item.hint}
                      className="group flex min-h-12 items-center gap-3 rounded-lg py-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary"
                    >
                      <item.icon className="h-4 w-4 shrink-0 text-ceis-primary dark:text-ceis-secondary" aria-hidden />
                      <span className="flex-1 text-sm text-fg group-hover:underline underline-offset-4">{item.label}</span>
                      <span className="text-xl font-semibold tabular-nums text-fg">{format.format(item.count)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </GlowCard>
    </section>
  );
};
