import React, { useEffect, useId, useRef, useState } from 'react';
import { niceMax } from '@/helpers/charts';

export interface LinePoint {
  label: string;
  value: number;
}

export interface LineChartProps {
  points: LinePoint[];
  /** Qué se mide, en plural: "visitas". */
  unit: string;
  /** Resumen para lectores de pantalla. */
  summary: string;
}

const HEIGHT = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 44 };
const TICKS = 4;

/** Serie temporal única: línea, velo al 10 % y cursor con los datos del día (ratón o flechas). */
export const LineChart: React.FC<LineChartProps> = ({ points, unit, summary }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const max = niceMax(Math.max(0, ...points.map((p) => p.value)), TICKS);
  const plotWidth = Math.max(1, width - PAD.left - PAD.right);
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const last = points.length - 1;
  const x = (i: number) => PAD.left + (last > 0 ? (i / last) * plotWidth : plotWidth / 2);
  const y = (value: number) => PAD.top + plotHeight - (value / max) * plotHeight;
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join('');
  const area = points.length > 1 ? `${line}L${x(last)},${y(0)}L${x(0)},${y(0)}Z` : '';

  // Unas pocas etiquetas, siempre con la primera y la última
  const labelCount = Math.min(points.length, Math.max(2, Math.floor(plotWidth / 110)));
  const labelled = [...new Set(Array.from({ length: labelCount }, (_, i) => Math.round((i / Math.max(1, labelCount - 1)) * last)))];

  const pickNearest = (e: React.PointerEvent) => {
    const offset = e.clientX - (frameRef.current?.getBoundingClientRect().left ?? 0) - PAD.left;
    setActive(Math.min(last, Math.max(0, Math.round((offset / plotWidth) * last))));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    setActive((i) => Math.min(last, Math.max(0, i === null ? last : i + (e.key === 'ArrowRight' ? 1 : -1))));
  };
  const point = active === null ? undefined : points[active];

  return (
    <div
      ref={frameRef}
      className="relative rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40"
      role="img"
      aria-label={summary}
      aria-describedby={point ? tooltipId : undefined}
      tabIndex={0}
      onPointerMove={pickNearest}
      onPointerDown={pickNearest}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      <svg width="100%" height={HEIGHT} aria-hidden className="block">
        {Array.from({ length: TICKS + 1 }, (_, i) => (max / TICKS) * i).map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} className="stroke-border" strokeWidth={1} />
            <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-fg-muted text-[11px] tabular-nums">
              {tick.toLocaleString('es-CO')}
            </text>
          </g>
        ))}
        {labelled.map((i) => (
          <text
            key={i}
            x={x(i)}
            y={HEIGHT - 8}
            textAnchor={points.length === 1 ? 'middle' : i === 0 ? 'start' : i === last ? 'end' : 'middle'}
            className="fill-fg-muted text-[11px]"
          >
            {points[i].label}
          </text>
        ))}
        {area && <path d={area} className="fill-ceis-accent/10" />}
        {line && <path d={line} fill="none" className="stroke-ceis-accent" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
        {point && active !== null && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + plotHeight} className="stroke-border-strong" strokeWidth={1} />}
        {(point || points.length === 1) && (
          <circle cx={x(active ?? 0)} cy={y(points[active ?? 0].value)} r={5} strokeWidth={2} className="fill-ceis-accent stroke-surface" />
        )}
      </svg>
      {point && active !== null && (
        <div
          id={tooltipId}
          role="status"
          className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-lg"
          style={{ left: x(active), transform: `translateX(${x(active) > width / 2 ? 'calc(-100% - 10px)' : '10px'})` }}
        >
          <span className="block text-sm font-bold tabular-nums text-fg">
            {point.value.toLocaleString('es-CO')} {unit}
          </span>
          <span className="text-fg-muted">{point.label}</span>
        </div>
      )}
    </div>
  );
};

export default LineChart;
