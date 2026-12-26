import type { GuideSubject } from '@/types/studyGuide.types';

/** Simulador de notas: cortes 1 y 2 pesan 30% cada uno y el corte 3, 40%. */
export const GRADE_MIN = 1.0;
export const GRADE_MAX = 5.0;
/** Nota mínima aprobatoria. */
export const PASSING_GRADE = 3.0;
export const DEFAULT_TARGET = 3.5;
/** Por encima de esto, la nota que falta se considera exigente. */
const DEMANDING_FROM = 4.0;
export const WEIGHTS = { c1: 0.3, c2: 0.3, c3: 0.4 } as const;

export interface GradeEntry {
  c1?: number;
  c2?: number;
  c3?: number;
}

export type GradeField = keyof GradeEntry;

/**
 * - pendiente: faltan los cortes 1 o 2.
 * - asegurada / alcanzable / exigente / imposible: con los cortes 1 y 2, según lo que pida el 3.
 * - cumplida / bajo-meta / reprobada: con los tres cortes, según la definitiva.
 */
export type SimulationStatus =
  | 'pendiente'
  | 'asegurada'
  | 'alcanzable'
  | 'exigente'
  | 'imposible'
  | 'cumplida'
  | 'bajo-meta'
  | 'reprobada';

export interface SubjectSimulation {
  subject: GuideSubject;
  /** Lo ya ganado con los cortes 1 y 2 (30%·c1 + 30%·c2). */
  partial: number | null;
  /** Nota mínima del corte 3 para la meta; solo si aún no se escribió el corte 3. */
  needed: number | null;
  /** Definitiva con los tres cortes. */
  final: number | null;
  status: SimulationStatus;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** 3,5 · 4,25 (coma decimal, como en las notas de la universidad). */
export const formatGrade = (n: number) => n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

/** Puntos que aporta cada corte a la definitiva (escala 0–5); el corte 3 que falta va aparte como «necesario». */
export function contributions(entry: GradeEntry | undefined): Record<GradeField, number> {
  return {
    c1: entry?.c1 !== undefined ? WEIGHTS.c1 * entry.c1 : 0,
    c2: entry?.c2 !== undefined ? WEIGHTS.c2 * entry.c2 : 0,
    c3: entry?.c3 !== undefined ? WEIGHTS.c3 * entry.c3 : 0,
  };
}

/** Nota en la escala 1,0–5,0 (acepta coma decimal) o undefined si está vacía o no es un número. */
export function parseGrade(value: string): number | undefined {
  const text = value.trim().replace(',', '.');
  if (text === '') return undefined;
  const n = Number(text);
  return Number.isFinite(n) ? Math.min(GRADE_MAX, Math.max(GRADE_MIN, n)) : undefined;
}

/** Definitiva = 0,3·c1 + 0,3·c2 + 0,4·c3. */
export const finalGrade = ({ c1, c2, c3 }: Required<GradeEntry>) => round2(WEIGHTS.c1 * c1 + WEIGHTS.c2 * c2 + WEIGHTS.c3 * c3);

/** Corte 3 necesario = (meta − 0,3·c1 − 0,3·c2) / 0,4. */
export function simulateSubject(subject: GuideSubject, entry: GradeEntry | undefined, target: number): SubjectSimulation {
  const { c1, c2, c3 } = entry ?? {};
  if (c1 === undefined || c2 === undefined) {
    return { subject, partial: null, needed: null, final: null, status: 'pendiente' };
  }
  const partial = round2(WEIGHTS.c1 * c1 + WEIGHTS.c2 * c2);
  if (c3 !== undefined) {
    const final = finalGrade({ c1, c2, c3 });
    const status: SimulationStatus = final < PASSING_GRADE ? 'reprobada' : final < target ? 'bajo-meta' : 'cumplida';
    return { subject, partial, needed: null, final, status };
  }
  const needed = round2((target - partial) / WEIGHTS.c3);
  const status: SimulationStatus =
    needed > GRADE_MAX ? 'imposible' : needed > DEMANDING_FROM ? 'exigente' : needed <= GRADE_MIN ? 'asegurada' : 'alcanzable';
  return { subject, partial, needed: Math.max(needed, GRADE_MIN), final: null, status };
}

export interface SimulationSummary {
  total: number;
  /** Asignaturas con los cortes 1 y 2. */
  withData: number;
  /** Asignaturas con los tres cortes. */
  finished: number;
  /** Promedio de lo que va: definitiva si hay tres cortes, si no el promedio de los cortes 1 y 2. */
  averageSoFar: number | null;
  /** Promedio de las definitivas ponderado por créditos. */
  weightedFinal: number | null;
  counts: Record<SimulationStatus, number>;
}

export function summarize(sims: SubjectSimulation[]): SimulationSummary {
  const counts = Object.fromEntries(
    (['pendiente', 'asegurada', 'alcanzable', 'exigente', 'imposible', 'cumplida', 'bajo-meta', 'reprobada'] as const).map((s) => [s, 0])
  ) as Record<SimulationStatus, number>;
  let sum = 0;
  let withData = 0;
  let finished = 0;
  let creditPoints = 0;
  let credits = 0;
  sims.forEach((s) => {
    counts[s.status] += 1;
    if (s.partial === null) return;
    withData += 1;
    if (s.final !== null) {
      finished += 1;
      sum += s.final;
      creditPoints += s.final * s.subject.credits;
      credits += s.subject.credits;
    } else {
      sum += s.partial / (WEIGHTS.c1 + WEIGHTS.c2);
    }
  });
  return {
    total: sims.length,
    withData,
    finished,
    averageSoFar: withData ? round2(sum / withData) : null,
    weightedFinal: credits ? round2(creditPoints / credits) : null,
    counts,
  };
}

// ─── Persistencia local (por versión del pensum, como el simulador de avance) ──

const gradesKey = (code: string) => `ceis_grade_sim:${code}`;
const targetKey = (code: string) => `ceis_grade_target:${code}`;

export function loadGrades(code: string): Record<string, GradeEntry> {
  try {
    const saved = localStorage.getItem(gradesKey(code));
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export function saveGrades(code: string, grades: Record<string, GradeEntry>): void {
  localStorage.setItem(gradesKey(code), JSON.stringify(grades));
}

export function clearGrades(code: string): void {
  localStorage.removeItem(gradesKey(code));
}

export function loadTarget(code: string): number {
  const saved = Number(localStorage.getItem(targetKey(code)));
  return Number.isFinite(saved) && saved >= GRADE_MIN && saved <= GRADE_MAX ? saved : DEFAULT_TARGET;
}

export function saveTarget(code: string, target: number): void {
  localStorage.setItem(targetKey(code), String(target));
}

// Materias que el estudiante eligió simular: ninguna por defecto
const selectionKey = (code: string) => `ceis_grade_subjects:${code}`;

export function loadSelection(code: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(selectionKey(code)) ?? '[]');
    return Array.isArray(saved) ? saved.filter((c): c is string => typeof c === 'string') : [];
  } catch {
    return [];
  }
}

export function saveSelection(code: string, codes: string[]): void {
  if (codes.length === 0) localStorage.removeItem(selectionKey(code));
  else localStorage.setItem(selectionKey(code), JSON.stringify(codes));
}
