import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { CHUNK_CELLS, chunkTraces } from './circuitTraces';
import './CircuitPulses.css';

const CELL = 22;
const TILE = CHUNK_CELLS * CELL;
const PAD = CELL * 0.16;

/** Una baldosa distinta por lado, para que izquierda y derecha no se vean calcadas. */
const TILES = { left: chunkTraces(0, 0, 7, 0.55, CELL), right: chunkTraces(0, 0, 11, 0.55, CELL) };
type Side = keyof typeof TILES;

/** Baldosa del circuito como patrón SVG: se dibuja una vez y el navegador la repite. */
const CircuitPattern: React.FC<{ id: string; side: Side }> = ({ id, side }) => (
  <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
    <g fill="none" stroke="currentColor" strokeLinejoin="round">
      {TILES[side].map((t) => (
        <path key={t.key} d={t.d} strokeOpacity={t.lit ? 0.32 : 0.14} strokeWidth={t.lit ? 1.25 : 1} />
      ))}
    </g>
    <g stroke="currentColor" strokeOpacity={0.3} fill="currentColor" fillOpacity={0.12}>
      {TILES[side].map((t) => (
        <React.Fragment key={t.key}>
          <circle cx={t.start[0]} cy={t.start[1]} r={PAD} />
          <circle cx={t.end[0]} cy={t.end[1]} r={PAD * 0.75} />
        </React.Fragment>
      ))}
    </g>
  </pattern>
);

// Bloques que cubren hasta 2464 × 1760 px; lo que sobra lo recorta el SVG
const PULSE_COLS = 7;
const PULSE_ROWS = 5;
const PULSES = Array.from({ length: PULSE_COLS * PULSE_ROWS }, (_, n) => {
  const [col, row] = [n % PULSE_COLS, Math.floor(n / PULSE_COLS)];
  return TILES.left
    .filter((t) => t.lit)
    .map((t, i) => ({
      key: `${n}-${t.key}`,
      d: t.d,
      x: col * TILE,
      y: row * TILE,
      // Duración y desfase deterministas: cada pulso a su ritmo, sin Math.random en el render
      duration: 2.4 + ((n * 7 + i * 13) % 10) * 0.25,
      delay: -((n * 11 + i * 5) % 17) * 0.3,
    }));
}).flat();

/** Pulsos de luz sobre las pistas marcadas, alineados con la baldosa del patrón. Solo el 404. */
const CircuitPulses: React.FC = () => (
  <g fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
    {PULSES.map((p) => (
      <path
        key={p.key}
        d={p.d}
        transform={`translate(${p.x} ${p.y})`}
        pathLength={1}
        className="circuit-pulse"
        style={{ '--pulse-duration': `${p.duration}s`, '--pulse-delay': `${p.delay}s` } as React.CSSProperties}
      />
    ))}
  </g>
);

interface CircuitBackdropProps {
  /** `sides`: dos franjas laterales fijas (sitio y panel). `full`: toda el área, desvanecida hacia el centro. */
  variant?: 'sides' | 'full';
  /** Color de las pistas. Por defecto, azul del sitio según el tema. */
  color?: string;
  /** Solo `sides`: clases de ancho y del borde izquierdo (en el panel la franja empieza tras el menú). */
  widthClass?: string;
  leftClass?: string;
  /** Solo `full`: pulsos de luz que recorren las pistas (sin ellos con movimiento reducido). */
  animated?: boolean;
}

/**
 * Circuitos azules de fondo.
 *
 * Es estático a propósito (salvo `animated`: pulsos de luz en el 404 y la despedida de logout). La versión animada ponía cientos de pulsos SVG a pantalla completa
 * bajo una máscara y obligaba a repintar toda la pantalla en cada fotograma (y a guardar capas
 * enormes en memoria). Aquí un patrón SVG se pinta una sola vez y el navegador lo repite.
 */
export const CircuitBackdrop: React.FC<CircuitBackdropProps> = ({
  variant = 'sides',
  color,
  widthClass = 'w-[clamp(120px,16vw,300px)]',
  leftClass = 'left-0',
  animated = false,
}) => {
  const { resolvedTheme } = useTheme();
  const stroke = color ?? (resolvedTheme === 'dark' ? 'var(--color-circuit)' : 'var(--color-ceis-accent)');

  if (variant === 'full') {
    return (
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        style={{ color: stroke, maskImage: 'radial-gradient(ellipse at center, transparent 15%, #000 75%)' }}
      >
        <defs>
          <CircuitPattern id="ceis-circuit-full" side="left" />
        </defs>
        <rect width="100%" height="100%" fill="url(#ceis-circuit-full)" />
        {animated && <CircuitPulses />}
      </svg>
    );
  }

  return (
    <>
      {(['left', 'right'] as const).map((side) => (
        <svg
          key={side}
          aria-hidden
          className={`pointer-events-none fixed inset-y-0 -z-10 hidden h-full md:block ${widthClass} ${side === 'left' ? leftClass : 'right-0'}`}
          style={{ color: stroke, maskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 35%, transparent)` }}
        >
          <defs>
            <CircuitPattern id={`ceis-circuit-${side}`} side={side} />
          </defs>
          <rect width="100%" height="100%" fill={`url(#ceis-circuit-${side})`} />
        </svg>
      ))}
    </>
  );
};

export default CircuitBackdrop;
