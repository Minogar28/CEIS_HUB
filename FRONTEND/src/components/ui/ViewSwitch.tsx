import type { LucideIcon } from 'lucide-react';
import { CalendarDays, LayoutGrid, List, ListOrdered, Network } from 'lucide-react';
import { cn } from '@/helpers/utils';

/** malla y lista: vistas del pensum. */
export type ContentView = 'grid' | 'list' | 'calendar' | 'malla' | 'lista';

const VIEWS: Record<ContentView, { label: string; icon: LucideIcon }> = {
  grid: { label: 'Vista de cuadrícula', icon: LayoutGrid },
  list: { label: 'Vista de lista', icon: List },
  calendar: { label: 'Vista de calendario', icon: CalendarDays },
  malla: { label: 'Vista de malla', icon: Network },
  lista: { label: 'Vista de lista por semestre', icon: ListOrdered },
};

export interface ViewSwitchProps<T extends ContentView> {
  views: readonly T[];
  value: T;
  onChange: (view: T) => void;
  className?: string;
}

export function ViewSwitch<T extends ContentView>({ views, value, onChange, className }: ViewSwitchProps<T>) {
  return (
    <div role="group" aria-label="Vista" className={cn('flex shrink-0 items-center gap-1 rounded-xl bg-surface-3 p-1', className)}>
      {views.map((view) => {
        const { label, icon: Icon } = VIEWS[view];
        return (
          <button
            key={view}
            type="button"
            onClick={() => onChange(view)}
            aria-label={label}
            aria-pressed={view === value}
            title={label}
            className={cn(
              'p-1.5 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
              view === value ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
            )}
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}
    </div>
  );
}

export default ViewSwitch;
