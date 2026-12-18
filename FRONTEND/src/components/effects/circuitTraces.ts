/*
 * Generador de pistas de circuito, tomado del efecto "circuit-board" de Dusk (techy).
 * Determinista: la misma semilla dibuja siempre el mismo tablero.
 */
export type Trace = {
  key: string;
  d: string;
  start: [number, number];
  end: [number, number];
  lit: boolean;
};

/** Celdas por lado de un bloque: el bloque es la baldosa que se repite. */
export const CHUNK_CELLS = 16;

// 8 directions, clockwise from east. Even indices are orthogonal, odd ones diagonal.
const DIRS: [number, number][] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function chunkTraces(cx: number, cy: number, seed: number, density: number, cell: number): Trace[] {
  const rand = mulberry32(seed * 73856093 + cx * 19349663 + cy * 83492791);
  const n = CHUNK_CELLS;
  const nodes = new Uint8Array(n * n);
  const crossings = new Set<number>();
  const wanted = Math.round(n * n * Math.min(Math.max(density, 0), 1) * 0.12);
  const traces: Trace[] = [];
  const ox = cx * n * cell + cell / 2;
  const oy = cy * n * cell + cell / 2;

  for (let attempt = 0; attempt < wanted * 4 && traces.length < wanted; attempt++) {
    let x = Math.floor(rand() * n);
    let y = Math.floor(rand() * n);
    if (nodes[y * n + x]) continue;

    let dir = Math.floor(rand() * 4) * 2;
    let diagonalLeft = 0;
    let turnSign = 1;
    const maxSteps = 4 + Math.floor(rand() * 14);
    const points: [number, number][] = [[x, y]];
    const visited = [y * n + x];

    for (let step = 0; step < maxSteps; step++) {
      let next = dir;
      if (diagonalLeft > 0) {
        diagonalLeft--;
        // Leave the 45° jog either back to the old heading or on to a full 90° turn.
        if (diagonalLeft === 0) next = (dir + (rand() < 0.5 ? turnSign : -turnSign) + 8) % 8;
      } else if (step > 0 && rand() < 0.3) {
        turnSign = rand() < 0.5 ? 1 : -1;
        next = (dir + turnSign + 8) % 8;
        diagonalLeft = 1 + Math.floor(rand() * 2);
      }
      const [dx, dy] = DIRS[next];
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n || nodes[ny * n + nx]) break;
      if (visited.includes(ny * n + nx)) break;
      if (dx !== 0 && dy !== 0) {
        // Two diagonals may not cross inside the same grid square.
        const square = Math.min(y, ny) * n + Math.min(x, nx);
        if (crossings.has(square)) break;
        crossings.add(square);
      }
      // Merge straight runs into a single segment.
      if (next === dir && points.length > 1) points[points.length - 1] = [nx, ny];
      else points.push([nx, ny]);
      dir = next;
      x = nx;
      y = ny;
      visited.push(y * n + x);
    }

    if (visited.length < 4) continue;
    for (const v of visited) nodes[v] = 1;

    const px = points.map(([gx, gy]) => [ox + gx * cell, oy + gy * cell] as [number, number]);

    traces.push({
      key: `${cx}:${cy}:${traces.length}`,
      d: px.map(([px0, py0], i) => `${i ? "L" : "M"}${px0} ${py0}`).join(""),
      start: px[0],
      end: px[px.length - 1],
      // Una de cada tres pistas va más marcada: da relieve sin animar nada
      lit: rand() < 0.33,
    });
  }

  return traces;
}
