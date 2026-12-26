import React from 'react';
import { useReactFlow, useViewportStore } from '@xyflow/react';
import { ChevronLeft, ChevronRight, Maximize, Minus, Plus } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/helpers/utils';
import { NODE_W, rangeLabel, visibleSemesters, type MallaColumn } from '../helpers/malla';

const duration = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);

/**
 * Barra de la malla: qué semestres se ven, salto a cualquiera y zoom. Va fuera del lienzo para
 * no tapar materias. Debe estar dentro del mismo `ReactFlowProvider` que la malla.
 */
export const MallaNavigator: React.FC<{ columns: MallaColumn[] }> = ({ columns }) => {
  const flow = useReactFlow();
  // Se suscribe a una cadena: solo se repinta cuando cambia lo que se ve, no en cada fotograma
  const visibleKey = useViewportStore((s) => visibleSemesters(columns, { x: s.transform[0], zoom: s.transform[2] }, s.width).join(','));
  const visible = visibleKey ? visibleKey.split(',').map(Number) : [];

  const goTo = (column: MallaColumn) => {
    const { y, zoom } = flow.getViewport();
    // Ese semestre queda a la izquierda, con su margen
    void flow.setViewport({ x: 20 - column.x * zoom, y, zoom }, { duration: duration() });
  };
  const step = (direction: 1 | -1) => {
    const { x, y, zoom } = flow.getViewport();
    void flow.setViewport({ x: x - direction * (NODE_W + 64) * 2 * zoom, y, zoom }, { duration: duration() });
  };

  return (
    <div role="toolbar" aria-label="Recorrer la malla" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-surface p-2 sm:px-3">
      <div className="flex min-w-0 flex-wrap items-center gap-1">
        <IconButton label="Semestres anteriores" onClick={() => step(-1)} disabled={visible.includes(columns[0]?.semester)}>
          <ChevronLeft className="h-4 w-4" />
        </IconButton>
        {columns.map((column) => (
          <button
            key={column.semester}
            type="button"
            onClick={() => goTo(column)}
            aria-label={`Ir al semestre ${column.semester}`}
            aria-current={visible.includes(column.semester) ? 'true' : undefined}
            className={cn(
              'h-8 min-w-8 cursor-pointer rounded-lg text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ceis-primary',
              visible.includes(column.semester) ? 'bg-ceis-dark text-white' : 'text-fg-muted hover:bg-surface-3 hover:text-fg'
            )}
          >
            {column.semester}
          </button>
        ))}
        <IconButton label="Semestres siguientes" onClick={() => step(1)} disabled={visible.includes(columns.at(-1)?.semester ?? 0)}>
          <ChevronRight className="h-4 w-4" />
        </IconButton>
      </div>
      <p className="text-sm text-fg-muted" aria-live="polite">
        Ves los semestres <strong className="font-semibold tabular-nums text-fg">{rangeLabel(visible)}</strong> de {columns.length}
      </p>
      <div className="ml-auto flex items-center gap-1">
        <IconButton label="Alejar" onClick={() => void flow.zoomOut({ duration: duration() })}>
          <Minus className="h-4 w-4" />
        </IconButton>
        <IconButton label="Acercar" onClick={() => void flow.zoomIn({ duration: duration() })}>
          <Plus className="h-4 w-4" />
        </IconButton>
        <IconButton label="Ver la malla completa" onClick={() => void flow.fitView({ duration: duration() })}>
          <Maximize className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
};
