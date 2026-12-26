import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BaseEdge,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useViewportStore,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CheckCircle2, Download, Lock, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn, slugify } from '@/helpers/utils';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useTheme } from '@/hooks/useTheme';
import type { Curriculum, Subject } from '@/types/curriculum.types';
import { buildMalla, HEADER_H, NODE_H, NODE_W, PORT_IN_Y, PORT_OUT_Y, relatedCodes } from '../helpers/malla';
import { downloadMalla } from '../helpers/mallaImage';
import { useAreas, type AreaInfo } from '../hooks/useAreas';
import { MallaNavigator } from './MallaNavigator';
import { PassedToggleButton, SubjectDetail } from './SubjectDetailModal';

type SubjectState = 'passed' | 'blocked' | 'open';
/**
 * Papel de cada materia respecto a la resaltada: sus prerrequisitos directos, las que
 * habilita directamente, el resto de la cadena y las que no tienen relación.
 */
type ChainRole = 'focus' | 'parent' | 'child' | 'chain' | 'other';

type SubjectData = {
  subject: Subject;
  area: AreaInfo | undefined;
  state: SubjectState;
  role: ChainRole | null;
  /** No cumple los filtros: se atenúa salvo que forme parte del resaltado directo. */
  filteredOut: boolean;
  /** Nombres de los prerrequisitos, para el texto accesible. */
  prerequisiteNames: string[];
  focusName: string | null;
  onOpen: (subject: Subject) => void;
  onHover: (code: string | null) => void;
  onKeyFocus: (code: string, element: HTMLElement) => void;
};
type SemesterData = { semester: number; credits: number; count: number; onMark?: (semester: number) => void };
type EdgeRole = 'parent' | 'child' | 'chain' | 'other' | null;
type MallaEdgeData = { path: string; role: EdgeRole; colors: EdgeColors };
type EdgeColors = { base: string; parent: string; child: string };

const STATE_LABEL: Record<SubjectState, string> = { passed: ' Aprobada.', blocked: ' Con prerrequisitos pendientes.', open: '' };
/** Por debajo de este zoom el texto normal no se lee: la tarjeta pasa a código y nombre grandes. */
const COMPACT_ZOOM = 0.7;
const MIN_ZOOM = 0.4;

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const RoleTag: React.FC<{ role: ChainRole | null; compact: boolean }> = ({ role, compact }) =>
  role === 'parent' || role === 'child' ? (
    <span
      className={cn(
        'absolute left-2 -translate-y-1/2 rounded-full font-semibold text-white shadow-sm',
        compact ? 'top-0 px-2.5 py-0.5 text-[16px]' : 'top-0 px-2 py-px text-[10px]',
        role === 'parent' ? 'bg-red-600 dark:bg-red-500' : 'bg-blue-600 dark:bg-blue-500'
      )}
    >
      {role === 'parent' ? 'Prerrequisito' : 'Habilita'}
    </span>
  ) : null;

const SubjectNode = memo(({ data }: NodeProps<Node<SubjectData>>) => {
  const { subject, area, state, role, filteredOut, prerequisiteNames, focusName } = data;
  const compact = useViewportStore((s) => s.transform[2] < COMPACT_ZOOM);
  const highlighted = role === 'focus' || role === 'parent' || role === 'child';
  // El resaltado manda sobre el filtro: un prerrequisito directo nunca queda borroso
  const opacity = role === 'other' ? 'opacity-20' : role === 'chain' ? 'opacity-55' : !highlighted && filteredOut ? 'opacity-30' : '';
  const relation =
    role === 'parent' && focusName ? ` Prerrequisito directo de ${focusName}.` : role === 'child' && focusName ? ` Habilitada por ${focusName}.` : '';
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} style={{ top: PORT_IN_Y }} className="!pointer-events-none !opacity-0" />
      <button
        type="button"
        onClick={() => data.onOpen(subject)}
        onMouseEnter={() => data.onHover(subject.code)}
        onMouseLeave={() => data.onHover(null)}
        onFocus={(e) => {
          data.onHover(subject.code);
          data.onKeyFocus(subject.code, e.currentTarget);
        }}
        onBlur={() => data.onHover(null)}
        style={{ width: NODE_W, height: NODE_H }}
        className={cn(
          'relative pointer-events-auto flex cursor-pointer flex-col rounded-xl border text-left transition-[opacity,border-color,box-shadow] duration-200',
          compact ? 'p-2' : 'p-3',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary',
          state === 'passed'
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
            : state === 'blocked'
              ? 'border-dashed border-border-strong bg-surface-2'
              : 'border-border bg-surface hover:border-ceis-primary',
          role === 'focus' && 'border-2 border-solid border-ceis-primary ring-4 ring-ceis-primary/25',
          role === 'parent' && 'border-[3px] border-solid border-red-600 dark:border-red-400',
          role === 'child' && 'border-[3px] border-dashed border-blue-600 dark:border-blue-400',
          opacity
        )}
      >
        {compact ? (
          <>
            <span className="text-[15px] font-bold leading-5 tabular-nums text-fg-muted">{subject.code}</span>
            <span className="line-clamp-3 text-[20px] font-semibold leading-[1.1] text-fg">{subject.name}</span>
          </>
        ) : (
          <>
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
          </>
        )}
        {/* El nombre accesible es el texto visible; créditos, prerrequisitos y estado solo se leen */}
        <span className="sr-only">
          , {subject.credits} créditos.{' '}
          {prerequisiteNames.length ? `Prerrequisitos: ${prerequisiteNames.join(', ')}.` : 'Sin prerrequisitos.'}
          {STATE_LABEL[state]}
          {relation}
        </span>
        <RoleTag role={role} compact={compact} />
      </button>
      <Handle type="source" position={Position.Right} isConnectable={false} style={{ top: PORT_OUT_Y }} className="!pointer-events-none !opacity-0" />
    </>
  );
});
SubjectNode.displayName = 'SubjectNode';

const SemesterNode = memo(({ data }: NodeProps<Node<SemesterData>>) => {
  const compact = useViewportStore((s) => s.transform[2] < COMPACT_ZOOM);
  return (
    <div style={{ width: NODE_W, height: HEADER_H - 8 }} className="flex items-center justify-between gap-2 rounded-xl bg-ceis-dark px-3.5 text-white">
      <div className="min-w-0">
        <h2 className={cn('font-semibold', compact ? 'text-[22px] leading-tight' : 'text-sm')}>Semestre {data.semester}</h2>
        {!compact && (
          <p className="whitespace-nowrap text-[11px] text-white/80">
            {data.credits} cr · {data.count} materias
          </p>
        )}
      </div>
      {data.onMark && (
        <button
          type="button"
          onClick={() => data.onMark!(data.semester)}
          title={`Aprobar todo el semestre ${data.semester}`}
          aria-label={`Aprobar todo el semestre ${data.semester}`}
          className="pointer-events-auto shrink-0 cursor-pointer rounded-lg p-1.5 text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          <CheckCircle2 className={compact ? 'h-6 w-6' : 'h-4 w-4'} />
        </button>
      )}
    </div>
  );
});
SemesterNode.displayName = 'SemesterNode';

const EDGE_STYLE: Record<Exclude<EdgeRole, null>, { width: number; opacity: number; dash?: string }> = {
  parent: { width: 3, opacity: 1 },
  child: { width: 2.5, opacity: 1, dash: '6 4' },
  chain: { width: 1.5, opacity: 0.45 },
  other: { width: 1.5, opacity: 0.1 },
};

const edgeColor = (role: EdgeRole, colors: EdgeColors) => (role === 'parent' ? colors.parent : role === 'child' ? colors.child : colors.base);

const MallaEdge = ({ data, markerEnd }: EdgeProps<Edge<MallaEdgeData>>) => {
  const style = data!.role ? EDGE_STYLE[data!.role] : { width: 1.5, opacity: 1, dash: undefined };
  return (
    <BaseEdge
      path={data!.path}
      markerEnd={markerEnd}
      style={{
        stroke: edgeColor(data!.role, data!.colors),
        strokeWidth: style.width,
        strokeDasharray: style.dash,
        opacity: style.opacity,
        transition: 'opacity 200ms, stroke 200ms',
      }}
    />
  );
};

const nodeTypes = { subject: SubjectNode, semester: SemesterNode };
const edgeTypes = { malla: MallaEdge };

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
  /** Materia fijada: su cadena queda resaltada y su detalle abierto en el panel lateral. */
  selectedSubject: Subject | null;
  onSelectSubject: (subject: Subject | null) => void;
  onTogglePassed: (subject: Subject) => void;
}

const MallaView: React.FC<CurriculumMapProps> = ({
  curriculum,
  subjects,
  matches,
  simulatorMode,
  passedCodes,
  hasUnmetPrerequisites,
  onSubjectClick,
  onMarkSemesterPassed,
  selectedSubject,
  onSelectSubject,
  onTogglePassed,
}) => {
  const { resolvedTheme } = useTheme();
  const [hover, setHover] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const flowRef = useRef<ReactFlowInstance | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const layout = useMemo(() => buildMalla(subjects), [subjects]);
  const passed = useMemo(() => new Set(passedCodes), [passedCodes]);
  const areas = useAreas(subjects);
  const nameOf = useMemo(() => new Map(subjects.map((s) => [s.code, s.name])), [subjects]);
  const positionOf = useMemo(() => new Map(layout.nodes.map((n) => [n.subject.code, n])), [layout]);

  // La materia fijada (clic) manda sobre la que está bajo el cursor
  const selectedCode = selectedSubject && nameOf.has(selectedSubject.code) ? selectedSubject.code : null;
  const focus = selectedCode ?? hover;

  const chain = useMemo(() => {
    if (!focus) return null;
    const related = relatedCodes(subjects, focus);
    return { ...related, up: new Set([...related.ancestors, focus]), down: new Set([...related.descendants, focus]) };
  }, [subjects, focus]);

  const roleOf = useCallback(
    (code: string): ChainRole | null => {
      if (!chain) return null;
      if (code === focus) return 'focus';
      if (chain.parents.has(code)) return 'parent';
      if (chain.children.has(code)) return 'child';
      if (chain.ancestors.has(code) || chain.descendants.has(code)) return 'chain';
      return 'other';
    },
    [chain, focus]
  );

  /** Lleva la vista a la materia si no se ve entera (foco con teclado, o al abrir su detalle). */
  const reveal = useCallback(
    (code: string) => {
      const flow = flowRef.current;
      const box = boxRef.current;
      const node = positionOf.get(code);
      if (!flow || !box || !node) return;
      const { x, y, zoom } = flow.getViewport();
      const margin = 24;
      const left = node.x * zoom + x;
      const top = node.y * zoom + y;
      const visible =
        left >= margin && top >= margin && left + NODE_W * zoom <= box.clientWidth - margin && top + NODE_H * zoom <= box.clientHeight - margin;
      if (!visible) void flow.setCenter(node.x + NODE_W / 2, node.y + NODE_H / 2, { zoom, duration: reducedMotion() ? 0 : 300 });
    },
    [positionOf]
  );

  const onKeyFocus = useCallback(
    (code: string, element: HTMLElement) => {
      // El navegador desplaza el contenedor (overflow: hidden) para mostrar el foco y descuadra la malla
      for (let el = element.parentElement; el && el !== boxRef.current?.parentElement; el = el.parentElement) {
        if (el.scrollLeft || el.scrollTop) {
          el.scrollLeft = 0;
          el.scrollTop = 0;
        }
      }
      reveal(code);
    },
    [reveal]
  );

  // Al fijar una materia el panel lateral encoge la malla: se espera al nuevo tamaño para centrarla
  useEffect(() => {
    if (!selectedCode) return;
    const frame = requestAnimationFrame(() => reveal(selectedCode));
    return () => cancelAnimationFrame(frame);
  }, [selectedCode, reveal]);

  const unpin = useCallback(() => onSelectSubject(null), [onSelectSubject]);
  useEscapeKey(unpin, Boolean(selectedCode));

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
          role: roleOf(subject.code),
          filteredOut: !matches.has(subject.code),
          prerequisiteNames: subject.prerequisites.map((code) => nameOf.get(code) ?? code),
          focusName: focus ? (nameOf.get(focus) ?? null) : null,
          onOpen: onSubjectClick,
          onHover: setHover,
          onKeyFocus,
        } satisfies SubjectData,
      })),
    ],
    [layout, areas, simulatorMode, passed, matches, roleOf, focus, nameOf, hasUnmetPrerequisites, onSubjectClick, onMarkSemesterPassed, onKeyFocus]
  );

  const colors = useMemo<EdgeColors>(
    () =>
      resolvedTheme === 'dark'
        ? { base: 'var(--color-border-strong)', parent: '#f87171', child: '#60a5fa' }
        : { base: 'var(--color-border-strong)', parent: '#dc2626', child: '#2563eb' },
    [resolvedTheme]
  );

  const edges = useMemo<Edge[]>(
    () =>
      layout.links.map((link) => {
        let role: EdgeRole = null;
        if (chain) {
          if (link.target === focus) role = 'parent';
          else if (link.source === focus) role = 'child';
          else if ((chain.up.has(link.source) && chain.up.has(link.target)) || (chain.down.has(link.source) && chain.down.has(link.target))) role = 'chain';
          else role = 'other';
        }
        const size = role === 'parent' || role === 'child' ? 16 : 14;
        return {
          id: link.id,
          source: link.source,
          target: link.target,
          type: 'malla',
          // Las flechas resaltadas por encima de las demás
          zIndex: role === 'parent' || role === 'child' ? 1 : 0,
          data: { path: link.path, role, colors },
          markerEnd: { type: MarkerType.ArrowClosed, width: size, height: size, color: edgeColor(role, colors) },
        };
      }),
    [layout, chain, focus, colors]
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

  const panelSubject = selectedCode ? selectedSubject : null;

  return (
    <section aria-label="Malla curricular" className="space-y-3">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-fg-muted" aria-label="Áreas">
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

      <div className="overflow-hidden rounded-2xl border border-border bg-surface-2">
      <MallaNavigator columns={layout.columns} />
      <div className="relative flex h-[min(78vh,760px)] min-h-[480px]">
        <div ref={boxRef} className="relative min-w-0 flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            forceColorMode={resolvedTheme}
            onInit={(instance) => {
              flowRef.current = instance;
              // Se ajusta al alto para que ninguna materia quede cortada por abajo, sin bajar de lo legible
              const height = boxRef.current?.clientHeight ?? 0;
              const zoom = Math.max(COMPACT_ZOOM, Math.min(0.85, (height - 40) / layout.height));
              void instance.setViewport({ x: 20, y: 20, zoom });
            }}
            onPaneClick={unpin}
            defaultViewport={{ x: 20, y: 20, zoom: 0.85 }}
            minZoom={MIN_ZOOM}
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
          />
        </div>

        {/* Detalle al lado de la malla, sin taparla: la cadena resaltada sigue a la vista */}
        {panelSubject && (
          <aside
            aria-label={`Detalle de ${panelSubject.name}`}
            className="absolute inset-x-0 bottom-0 z-10 flex max-h-[60%] flex-col border-t border-border bg-surface shadow-lg lg:static lg:max-h-none lg:w-[22rem] lg:shrink-0 lg:border-t-0 lg:border-l lg:shadow-none"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border p-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold tracking-tight text-fg">{panelSubject.name}</h2>
                <p className="mt-0.5 text-[13px] text-fg-muted">
                  Código {panelSubject.code} · Semestre {panelSubject.semester}
                </p>
              </div>
              <button
                type="button"
                onClick={unpin}
                aria-label="Cerrar detalle"
                className="-m-1 shrink-0 cursor-pointer rounded-lg p-1.5 text-fg-subtle transition-colors hover:bg-surface-3 hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <SubjectDetail subject={panelSubject} allSubjects={subjects} isPassed={passed.has(panelSubject.code)} onSelectSubject={onSelectSubject} />
            </div>
            <div className="flex justify-end border-t border-border p-4">
              <PassedToggleButton subject={panelSubject} isPassed={passed.has(panelSubject.code)} onToggle={onTogglePassed} />
            </div>
          </aside>
        )}
      </div>
      </div>
      <p className="text-[13px] text-fg-muted">
        Arrastra o usa los números de semestre para recorrer la malla. Pasa el cursor o el foco por una materia para ver su cadena: borde rojo con la etiqueta «Prerrequisito» para lo que
        exige directamente y borde azul punteado con «Habilita» para lo que abre.
        {simulatorMode ? ' Toca una materia para marcarla como aprobada.' : ' Tócala para fijar el resaltado y ver el detalle; Escape o un clic en el fondo lo quitan.'}
      </p>
    </section>
  );
};

/** Malla curricular horizontal: un semestre por columna y una flecha por prerrequisito. */
export const CurriculumMap: React.FC<CurriculumMapProps> = (props) => (
  <ReactFlowProvider>
    <MallaView {...props} />
  </ReactFlowProvider>
);

export default CurriculumMap;
