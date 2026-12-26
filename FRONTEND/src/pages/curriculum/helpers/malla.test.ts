import { describe, expect, it } from 'vitest';
import type { Subject } from '@/types/curriculum.types';
import { NODE_H, NODE_W, PORT_IN_Y, PORT_OUT_Y, buildMalla, rangeLabel, relatedCodes, roundedPath, type MallaLink, visibleSemesters } from './malla';

const subject = (code: string, semester: number, prerequisites: string[] = []): Subject => ({
  code,
  name: `Materia ${code}`,
  semester,
  credits: 3,
  area: 'software',
  areaLabel: 'Software',
  prerequisites,
  unlocks: [],
  description: '',
});

const overlaps = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  a.x < b.x + NODE_W && b.x < a.x + NODE_W && a.y < b.y + NODE_H && b.y < a.y + NODE_H;

describe('malla curricular', () => {
  const subjects = [
    subject('A', 1),
    subject('B', 1),
    subject('C', 1),
    subject('D', 2, ['B']),
    subject('E', 2, ['A']),
    subject('F', 3, ['D']),
    subject('G', 4, ['A', 'E']),
  ];
  const layout = buildMalla(subjects);
  const node = (code: string) => layout.nodes.find((n) => n.subject.code === code)!;

  it('un semestre por columna, de izquierda a derecha, sin tarjetas encimadas', () => {
    expect(layout.columns.map((c) => c.semester)).toEqual([1, 2, 3, 4]);
    expect(node('A').col).toBe(0);
    expect(node('G').col).toBe(3);
    for (const a of layout.nodes) for (const b of layout.nodes) if (a !== b) expect(overlaps(a, b)).toBe(false);
  });

  it('cada materia queda en la fila de su prerrequisito si está libre', () => {
    expect(node('D').row).toBe(node('B').row);
    expect(node('E').row).toBe(node('A').row);
    expect(node('F').row).toBe(node('D').row);
  });

  it('una flecha por prerrequisito, del borde derecho al izquierdo', () => {
    expect(layout.links.map((l) => l.id).sort()).toEqual(['A->E', 'A->G', 'B->D', 'D->F', 'E->G']);
    for (const link of layout.links) {
      const [start, end] = [link.points[0], link.points[link.points.length - 1]];
      expect(start[0]).toBe(node(link.source).x + NODE_W);
      expect(end[0]).toBe(node(link.target).x);
      // Sale abajo y entra arriba: nunca a la misma altura
      expect(start[1]).toBe(node(link.source).y + PORT_OUT_Y);
      expect(end[1]).toBe(node(link.target).y + PORT_IN_Y);
    }
  });

  it('las flechas largas no cruzan ninguna tarjeta', () => {
    const inside = (x: number, y: number) => layout.nodes.some((n) => x > n.x && x < n.x + NODE_W && y > n.y && y < n.y + NODE_H);
    for (const link of layout.links) {
      for (let i = 1; i < link.points.length; i++) {
        const [a, b] = [link.points[i - 1], link.points[i]];
        for (let t = 0.05; t < 1; t += 0.05) expect(inside(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)).toBe(false);
      }
    }
  });

  it('separa los prerrequisitos y lo que habilita directo del resto de la cadena', () => {
    const e = relatedCodes(subjects, 'E');
    expect([...e.parents]).toEqual(['A']);
    expect([...e.children]).toEqual(['G']);
    expect([...e.ancestors]).toEqual(['A']);
    expect([...e.descendants]).toEqual(['G']);
    const f = relatedCodes(subjects, 'F');
    expect([...f.parents]).toEqual(['D']);
    expect([...f.ancestors].sort()).toEqual(['B', 'D']);
    const b = relatedCodes(subjects, 'B');
    expect([...b.children]).toEqual(['D']);
    expect([...b.descendants].sort()).toEqual(['D', 'F']);
  });

  it('redondea las esquinas y une los tramos rectos', () => {
    expect(roundedPath([[0, 0], [10, 0], [20, 0]])).toBe('M 0 0 L 20 0');
    expect(roundedPath([[0, 0], [20, 0], [20, 20]])).toContain('Q 20 0');
  });

  it('la flecha que sale de una tarjeta no empalma con la que entra en su vecina de fila', () => {
    // Y queda en la fila de X (sus vecinas ocupan las demás) pero su prerrequisito es W; Z exige X
    const crossed = buildMalla([
      subject('X', 1),
      subject('W', 1),
      subject('S', 2, ['W']),
      subject('R', 2, ['W']),
      subject('Y', 2, ['W']),
      subject('Z', 3, ['X']),
    ]);
    const at = (code: string) => crossed.nodes.find((n) => n.subject.code === code)!;
    expect(at('Y').row).toBe(at('X').row);
    const horizontals = (link: MallaLink) =>
      link.points.slice(1).flatMap((b, i) => {
        const a = link.points[i];
        return a[1] === b[1] ? [{ y: a[1], from: Math.min(a[0], b[0]), to: Math.max(a[0], b[0]) }] : [];
      });
    for (const a of crossed.links)
      for (const b of crossed.links) {
        if (a.source === b.source || a.target === b.target) continue;
        for (const sa of horizontals(a))
          for (const sb of horizontals(b)) expect(sa.y === sb.y && sa.from < sb.to && sb.from < sa.to).toBe(false);
      }
  });
});

describe('semestres visibles en el lienzo', () => {
  const columns = [1, 2, 3].map((semester, i) => ({ semester, x: i * 240, credits: 0, count: 0 }));

  it('cuenta las columnas cuyo centro está dentro', () => {
    expect(visibleSemesters(columns, { x: 0, zoom: 1 }, 400)).toEqual([1, 2]);
    expect(visibleSemesters(columns, { x: -240, zoom: 1 }, 400)).toEqual([2, 3]);
  });

  it('con menos zoom caben todas', () => {
    expect(visibleSemesters(columns, { x: 0, zoom: 0.5 }, 400)).toEqual([1, 2, 3]);
  });

  it('nombra el tramo', () => {
    expect(rangeLabel([2, 3, 4])).toBe('2–4');
    expect(rangeLabel([5])).toBe('5');
  });
});
