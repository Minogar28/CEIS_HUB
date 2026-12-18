import React, { memo, useMemo, useState } from 'react';
import {
  BaseEdge,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CheckCircle2, Download, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn, slugify } from '@/helpers/utils';
import { useTheme } from '@/hooks/useTheme';
import type { Curriculum, Subject } from '@/types/curriculum.types';
import { buildMalla, HEADER_H, NODE_H, NODE_W, relatedCodes } from '../helpers/malla';
import { downloadMalla } from '../helpers/mallaImage';
import { useAreas, type AreaInfo } from '../hooks/useAreas';

type SubjectState = 'passed' | 'blocked' | 'open';

type SubjectData = {
  subject: Subject;
  area: AreaInfo | undefined;
  state: SubjectState;
  dim: boolean;
  focused: boolean;
  onOpen: (subject: Subject) => void;
  onFocusChange: (code: string | null) => void;
};
type SemesterData = { semester: number; credits: number; count: number; onMark?: (semester: number) => void };
type MallaEdgeData = { path: string; active: boolean; dim: boolean };

const STATE_LABEL: Record<SubjectState, string> = { passed: 'aprobada', blocked: 'con prerrequisitos pendientes', open: '' };

const SubjectNode = memo(({ data }: NodeProps<Node<SubjectData>>) => {
  const { subject, area, state, dim, focused } = data;
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} className="!pointer-events-none !opacity-0" />
      <button
        type="button"
        onClick={() => data.onOpen(subject)}
        onMouseEnter={() => data.onFocusChange(subject.code)}
        onMouseLeave={() => data.onFocusChange(null)}
        onFocus={() => data.onFocusChange(subject.code)}
        onBlur={() => data.onFocusChange(null)}
        style={{ width: NODE_W, height: NODE_H }}
        className={cn(
          'pointer-events-auto flex cursor-pointer flex-col rounded-xl border p-3 text-left transition-[opacity,border-color,box-shadow] duration-200',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary',
          state === 'passed'
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
            : state === 'blocked'
              ? 'border-dashed border-border-strong bg-surface-2'
              : 'border-border bg-surface hover:border-ceis-primary',
          focused && 'border-ceis-primary ring-2 ring-ceis-primary/30',
          dim && 'opacity-30'
        )}
      >
        <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-fg">{subject.name}</span>
        <span className="mt-auto flex items-center gap-1.5 text-[11px] text-fg-muted">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: area?.color }} aria-hidden />
          <span className="truncate">{area?.name}</span>
        </span>
        <span className="mt-0.5 flex items-center justify-between text-[11px] tabular-nums text-fg-muted">
          <span>
            {subject.code} · {subject.credits} cr
          </span>
          {state === 'passed' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />}
          {state === 'blocked' && <Lock className="h-3.5 w-3.5" aria-hidden />}
        </span>
        {/* El nombre accesible es el texto visible; el estado solo se lee */}
        <span className="sr-only">, {subject.credits} créditos, {STATE_LABEL[state]}</span>
      </button>
      <Handle type="source" position={Position.Right} isConnectable={false} className="!pointer-events-none !opacity-0" />
    </>
  );
});
SubjectNode.displayName = 'SubjectNode';

const SemesterNode = memo(({ data }: NodeProps<Node<SemesterData>>) => (
  <div style={{ width: NODE_W, height: HEADER_H - 8 }} className="flex items-center justify-between gap-2 rounded-xl bg-ceis-dark px-3.5 text-white">
    <div className="min-w-0">
      <h2 className="text-sm font-semibold">Semestre {data.semester}</h2>
      <p className="whitespace-nowrap text-[11px] text-white/80">
        {data.credits} cr · {data.count} materias
      </p>
    </div>
    {data.onMark && (
      <button
        type="button"
        onClick={() => data.onMark!(data.semester)}
        title={`Aprobar todo el semestre ${data.semester}`}
        aria-label={`Aprobar todo el semestre ${data.semester}`}
        className="pointer-events-auto shrink-0 cursor-pointer rounded-lg p-1.5 text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
      >
        <CheckCircle2 className="h-4 w-4" />
      </button>
    )}
  </div>
));
SemesterNode.displayName = 'SemesterNode';

const MallaEdge = ({ data, markerEnd }: EdgeProps<Edge<MallaEdgeData>>) => (
  <BaseEdge
    path={data!.path}
    markerEnd={markerEnd}
    style={{
      stroke: data!.active ? 'var(--color-ceis-primary)' : 'var(--color-border-strong)',
      strokeWidth: data!.active ? 2 : 1.5,
      opacity: data!.dim ? 0.15 : 1,
      transition: 'opacity 200ms, stroke 200ms',
    }}
  />
);

const nodeTypes = { subject: SubjectNode, semester: SemesterNode };
const edgeTypes = { malla: MallaEdge };

const ARIA = {
  'controls.ariaLabel': 'Controles de la malla',
  'controls.zoomIn.ariaLabel': 'Acercar',
  'controls.zoomOut.ariaLabel': 'Alejar',
  'controls.fitView.ariaLabel': 'Ver la malla completa',
};

export interface CurriculumMapProps {
  curriculum: Curriculum;
  subjects: Subject[];
  /** Materias que cumplen los filtros; las demás se atenúan. */
  matches: Set<string>;
  simulatorMode: boolean;
  passedCodes: string[];
  hasUnmetPrerequisites: (subject: Subject) => boolean;
  onSubjectClick: (subject: Subject) => void;
  onMarkSemesterPassed: (semester: number) => void;
}

/** Malla curricular horizontal: un semestre por columna y una flecha por prerrequisito. */
export const CurriculumMap: React.FC<CurriculumMapProps> = ({
  curriculum,
  subjects,
  matches,
  simulatorMode,
  passedCodes,
  hasUnmetPrerequisites,
  onSubjectClick,
  onMarkSemesterPassed,
}) => {
  const { resolvedTheme } = useTheme();
  const [focus, setFocus] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const layout = useMemo(() => buildMalla(subjects), [subjects]);
  const passed = useMemo(() => new Set(passedCodes), [passedCodes]);
  const areas = useAreas(subjects);

  const chain = useMemo(() => {
    if (!focus) return null;
    const { ancestors, descendants } = relatedCodes(subjects, focus);
    return { up: new Set([...ancestors, focus]), down: new Set([...descendants, focus]) };
  }, [subjects, focus]);

  const nodes = useMemo<Node[]>(
    () => [
      ...layout.columns.map((col) => ({
        id: `sem-${col.semester}`,
        type: 'semester',
        position: { x: col.x, y: 0 },
        width: NODE_W,
        height: HEADER_H - 8,
        selectable: false,
        data: { semester: col.semester, credits: col.credits, count: col.count, onMark: simulatorMode ? onMarkSemesterPassed : undefined },
      })),
      ...layout.nodes.map(({ subject, x, y }) => ({
        id: subject.code,
        type: 'subject',
        position: { x, y },
        width: NODE_W,
        height: NODE_H,
        data: {
          subject,
          area: areas.byKey.get(subject.area),
          state: (simulatorMode && passed.has(subject.code) ? 'passed' : hasUnmetPrerequisites(subject) ? 'blocked' : 'open') as SubjectState,
          dim: !matches.has(subject.code) || (chain !== null && !chain.up.has(subject.code) && !chain.down.has(subject.code)),
          focused: focus === subject.code,
          onOpen: onSubjectClick,
          onFocusChange: setFocus,
        },
      })),
    ],
    [layout, areas, simulatorMode, passed, matches, chain, focus, hasUnmetPrerequisites, onSubjectClick, onMarkSemesterPassed]
  );

  const edges = useMemo<Edge[]>(
    () =>
      layout.links.map((link) => {
        const active = Boolean(chain && ((chain.up.has(link.source) && chain.up.has(link.target)) || (chain.down.has(link.source) && chain.down.has(link.target))));
        return {
          id: link.id,
          source: link.source,
          target: link.target,
          type: 'malla',
          data: { path: link.path, active, dim: Boolean(chain) && !active },
          markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: active ? 'var(--color-ceis-primary)' : 'var(--color-border-strong)' },
        };
      }),
    [layout, chain]
  );

  const download = async () => {
    setIsDownloading(true);
    try {
      await downloadMalla(
        layout,
        {
          title: `Malla curricular · ${curriculum.name}`,
          subtitle: `Ingeniería de Sistemas · Universidad de Cartagena · ${subjects.length} asignaturas · ${curriculum.totalCredits || subjects.reduce((s, x) => s + x.credits, 0)} créditos`,
          passed: simulatorMode ? passed : undefined,
          areas: areas.byKey,
          legend: areas.used,
        },
        `malla-${slugify(curriculum.code)}.png`
      );
    } catch {
      toast.error('No se pudo generar la imagen de la malla.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section aria-label="Malla curricular" className="space-y-3">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-fg-muted" aria-label="Áreas">
          {areas.used.map((area) => (
            <li key={area.key} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: area.color }} aria-hidden />
              {area.name}
            </li>
          ))}
        </ul>
        <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={download} isLoading={isDownloading} className="shrink-0">
          Descargar malla
        </Button>
      </div>

      <div className="h-[min(78vh,760px)] min-h-[480px] overflow-hidden rounded-2xl border border-border bg-surface-2">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          forceColorMode={resolvedTheme}
          ariaLabelConfig={ARIA}
          defaultViewport={{ x: 20, y: 20, zoom: 0.85 }}
          minZoom={0.25}
          maxZoom={1.5}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          zoomOnScroll={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          proOptions={{ hideAttribution: true }}
          style={{ background: 'transparent' }}
        >
          <Controls showInteractive={false} position="bottom-left" />
        </ReactFlow>
      </div>
      <p className="text-xs text-fg-muted">
        Arrastra para recorrer la malla. Pasa el cursor o el foco por una materia para ver sus prerrequisitos y lo que habilita.
        {simulatorMode ? ' Toca una materia para marcarla como aprobada.' : ' Tócala para ver el detalle.'}
      </p>
    </section>
  );
};

export default CurriculumMap;
