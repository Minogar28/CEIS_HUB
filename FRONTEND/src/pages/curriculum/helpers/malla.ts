import type { Subject } from '@/types/curriculum.types';

/**
 * Geometría de la malla curricular: un semestre por columna, de izquierda a derecha.
 * La comparten la vista interactiva (React Flow) y la imagen descargable, así que las
 * dos dibujan exactamente lo mismo.
 */
export const NODE_W = 176;
export const NODE_H = 104;
export const HEADER_H = 56;
const GAP_X = 64;
const GAP_Y = 28;
const TRACK_PAD = 14;
const LANE_PAD = 8;
const RADIUS = 8;

export interface MallaNode {
  subject: Subject;
  x: number;
  y: number;
  col: number;
  row: number;
}

export interface MallaColumn {
  semester: number;
  x: number;
  credits: number;
  count: number;
}

export interface MallaLink {
  id: string;
  /** Código del prerrequisito. */
  source: string;
  /** Código de la asignatura que lo exige. */
  target: string;
  points: [number, number][];
  /** Trazo SVG con esquinas redondeadas. */
  path: string;
}

export interface MallaLayout {
  nodes: MallaNode[];
  columns: MallaColumn[];
  links: MallaLink[];
  width: number;
  height: number;
}

const colX = (col: number) => col * (NODE_W + GAP_X);
const rowY = (row: number) => HEADER_H + GAP_Y + row * (NODE_H + GAP_Y);

/** Cada materia va, si puede, en la fila de su prerrequisito: las cadenas quedan en línea recta. */
function placeRows(columns: Subject[][], byCode: Map<string, Subject>) {
  const rowOf = new Map<string, number>();
  for (const subjects of columns) {
    const taken = new Set<number>();
    const desired = (subject: Subject) => {
      const parents = subject.prerequisites
        .map((code) => byCode.get(code))
        .filter((p): p is Subject => Boolean(p) && rowOf.has(p!.code))
        .sort((a, b) => b.semester - a.semester);
      return parents.length ? rowOf.get(parents[0].code)! : null;
    };
    const anchored = subjects.map((s) => ({ s, want: desired(s) })).filter((e) => e.want !== null) as { s: Subject; want: number }[];
    anchored.sort((a, b) => a.want - b.want);
    for (const { s, want } of anchored) {
      // La más cercana a la deseada, primero hacia abajo
      let row = want;
      for (let d = 1; taken.has(row); d++) {
        if (!taken.has(want + d)) row = want + d;
        else if (want - d >= 0 && !taken.has(want - d)) row = want - d;
      }
      taken.add(row);
      rowOf.set(s.code, row);
    }
    let next = 0;
    for (const s of subjects) {
      if (rowOf.has(s.code)) continue;
      while (taken.has(next)) next++;
      taken.add(next);
      rowOf.set(s.code, next);
    }
  }
  return rowOf;
}

/** Quita puntos repetidos y los intermedios de un tramo recto. */
function simplify(points: [number, number][]): [number, number][] {
  const unique = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
  return unique.filter((p, i) => {
    if (i === 0 || i === unique.length - 1) return true;
    const [a, b] = [unique[i - 1], unique[i + 1]];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
}

export function roundedPath(points: [number, number][]): string {
  const pts = simplify(points);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [prev, p, next] = [pts[i - 1], pts[i], pts[i + 1]];
    const inLen = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const outLen = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const r = Math.min(RADIUS, inLen / 2, outLen / 2);
    const a = [p[0] - ((p[0] - prev[0]) / inLen) * r, p[1] - ((p[1] - prev[1]) / inLen) * r];
    const b = [p[0] + ((next[0] - p[0]) / outLen) * r, p[1] + ((next[1] - p[1]) / outLen) * r];
    d += ` L ${a[0]} ${a[1]} Q ${p[0]} ${p[1]} ${b[0]} ${b[1]}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L ${last[0]} ${last[1]}`;
}

type Track = { kind: 'gutter' | 'lane'; key: number; source: string };
type Coord = number | Track;

/** Reparte los carriles de cada pasillo entre las materias de origen: dos flechas distintas no se pisan. */
function allocator() {
  const lists = new Map<string, string[]>();
  const id = (t: Track) => `${t.kind}:${t.key}`;
  return {
    claim(track: Track): Track {
      const list = lists.get(id(track)) ?? [];
      if (!list.includes(track.source)) list.push(track.source);
      lists.set(id(track), list);
      return track;
    },
    resolve(track: Track): number {
      const list = lists.get(id(track))!;
      const index = list.indexOf(track.source);
      const spread = (size: number) => (list.length === 1 ? size / 2 : (index * size) / (list.length - 1));
      if (track.kind === 'gutter') return colX(track.key) + NODE_W + TRACK_PAD + spread(GAP_X - TRACK_PAD * 2);
      return rowY(track.key) - GAP_Y + LANE_PAD + spread(GAP_Y - LANE_PAD * 2);
    },
  };
}

export function buildMalla(subjects: Subject[]): MallaLayout {
  const semesters = [...new Set(subjects.map((s) => s.semester))].sort((a, b) => a - b);
  const semesterCol = new Map(semesters.map((s, i) => [s, i]));
  const byCode = new Map(subjects.map((s) => [s.code, s]));
  const columns = semesters.map((sem) => subjects.filter((s) => s.semester === sem));
  const rowOf = placeRows(columns, byCode);

  const nodes: MallaNode[] = subjects.map((subject) => {
    const col = semesterCol.get(subject.semester)!;
    const row = rowOf.get(subject.code)!;
    return { subject, col, row, x: colX(col), y: rowY(row) };
  });
  const nodeOf = new Map(nodes.map((n) => [n.subject.code, n]));
  const occupied = new Set(nodes.map((n) => `${n.col}:${n.row}`));
  const rowFree = (row: number, from: number, to: number) => {
    for (let c = from; c <= to; c++) if (occupied.has(`${c}:${row}`)) return false;
    return true;
  };

  const tracks = allocator();
  const routes: { source: string; target: string; points: [Coord, Coord][] }[] = [];
  for (const t of nodes) {
    for (const code of t.subject.prerequisites) {
      const s = nodeOf.get(code);
      if (!s) continue;
      const sx = s.x + NODE_W;
      const sy = s.y + NODE_H / 2;
      const tx = t.x;
      const ty = t.y + NODE_H / 2;
      const gutter = (col: number) => tracks.claim({ kind: 'gutter', key: col, source: code });
      const lane = () => tracks.claim({ kind: 'lane', key: t.row, source: code });
      let points: [Coord, Coord][];
      if (t.col === s.col + 1) {
        const g = gutter(s.col);
        points = [[sx, sy], [g, sy], [g, ty], [tx, ty]];
      } else if (t.col > s.col + 1 && rowFree(s.row, s.col + 1, t.col - 1)) {
        const g = gutter(t.col - 1);
        points = [[sx, sy], [g, sy], [g, ty], [tx, ty]];
      } else if (t.col > s.col + 1 && rowFree(t.row, s.col + 1, t.col - 1)) {
        const g = gutter(s.col);
        points = [[sx, sy], [g, sy], [g, ty], [tx, ty]];
      } else {
        // Por el pasillo entre filas, sin atravesar ninguna tarjeta
        const [g1, l, g2] = [gutter(s.col), lane(), gutter(t.col - 1)];
        points = [[sx, sy], [g1, sy], [g1, l], [g2, l], [g2, ty], [tx, ty]];
      }
      routes.push({ source: code, target: t.subject.code, points });
    }
  }

  const value = (c: Coord) => (typeof c === 'number' ? c : tracks.resolve(c));
  const links = routes.map(({ source, target, points }) => {
    const resolved = points.map(([x, y]) => [value(x), value(y)] as [number, number]);
    return { id: `${source}->${target}`, source, target, points: resolved, path: roundedPath(resolved) };
  });

  const rows = Math.max(0, ...nodes.map((n) => n.row + 1));
  return {
    nodes,
    columns: semesters.map((semester, col) => ({
      semester,
      x: colX(col),
      credits: columns[col].reduce((sum, s) => sum + s.credits, 0),
      count: columns[col].length,
    })),
    links,
    width: Math.max(0, colX(semesters.length) - GAP_X),
    height: rowY(rows) - GAP_Y,
  };
}

/** Prerrequisitos (directos e indirectos) y lo que habilita, para resaltar la cadena de una materia. */
export function relatedCodes(subjects: Subject[], code: string): { ancestors: Set<string>; descendants: Set<string> } {
  const byCode = new Map(subjects.map((s) => [s.code, s]));
  const walk = (start: string, next: (s: Subject) => string[]) => {
    const seen = new Set<string>();
    const stack = [...(byCode.get(start) ? next(byCode.get(start)!) : [])];
    while (stack.length) {
      const current = stack.pop()!;
      if (seen.has(current) || !byCode.has(current)) continue;
      seen.add(current);
      stack.push(...next(byCode.get(current)!));
    }
    return seen;
  };
  const unlocks = (s: Subject) => subjects.filter((o) => o.prerequisites.includes(s.code)).map((o) => o.code);
  return { ancestors: walk(code, (s) => s.prerequisites), descendants: walk(code, unlocks) };
}
