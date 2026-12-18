import type { GuideSubject } from '@/types/curriculum.types';

/** Simulador de notas: cortes 1 y 2 con peso 30% cada uno; el corte 3 pesa 40%. */
export const GRADE_MIN = 1.0;
export const GRADE_MAX = 5.0;
export const DEFAULT_TARGET = 3.5;
export const WEIGHTS = { corte1: 0.3, corte2: 0.3, corte3: 0.4 } as const;

export interface GradeEntry {
  c1?: number;
  c2?: number;
}

export type SimulationStatus = 'pendiente' | 'imposible' | 'exigente' | 'alcanzable';

export interface SubjectSimulation {
  subject: GuideSubject;
  /** Lo ya asegurado: 30%·c1 + 30%·c2. */
  partial: number | null;
  /** Nota mínima del corte 3 para alcanzar el objetivo (null si falta algún corte). */
  needed: number | null;
  status: SimulationStatus;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Nota válida en escala 1.0–5.0 o undefined si el campo está vacío/inválido. */
export function parseGrade(value: string): number | undefined {
  if (value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= GRADE_MIN && n <= GRADE_MAX ? n : undefined;
}

/**
 * Corte 3 necesario = (objetivo − 0.30·c1 − 0.30·c2) / 0.40.
 * Exigente si pide más de 4.0; imposible si pide más de 5.0.
 */
export function simulateSubject(subject: GuideSubject, entry: GradeEntry | undefined, target: number): SubjectSimulation {
  const { c1, c2 } = entry ?? {};
  if (c1 === undefined || c2 === undefined) {
    return { subject, partial: null, needed: null, status: 'pendiente' };
  }
  const partial = round2(WEIGHTS.corte1 * c1 + WEIGHTS.corte2 * c2);
  const needed = round2((target - partial) / WEIGHTS.corte3);
  const status: SimulationStatus = needed > GRADE_MAX ? 'imposible' : needed > 4.0 ? 'exigente' : 'alcanzable';
  return { subject, partial, needed, status };
}

export interface SimulationSummary {
  total: number;
  conDatos: number;
  /** Promedio de las notas de los dos primeros cortes (lo que va "en camino"). */
  averageSoFar: number | null;
  counts: Record<SimulationStatus, number>;
}

export function summarize(sims: SubjectSimulation[]): SimulationSummary {
  const counts: Record<SimulationStatus, number> = { pendiente: 0, imposible: 0, exigente: 0, alcanzable: 0 };
  let sum = 0;
  let conDatos = 0;
  sims.forEach((s) => {
    counts[s.status] += 1;
    if (s.partial !== null && s.needed !== null) {
      conDatos += 1;
      sum += (s.partial / (WEIGHTS.corte1 + WEIGHTS.corte2));
    }
  });
  return { total: sims.length, conDatos, averageSoFar: conDatos ? round2(sum / conDatos) : null, counts };
}

// ─── Persistencia local (por versión del pensum, como el simulador de avance) ──

const GRADES_PREFIX = 'ceis_grade_sim';
const TARGET_PREFIX = 'ceis_grade_target';

const gradesKey = (code: string) => `${GRADES_PREFIX}:${code}`;
const targetKey = (code: string) => `${TARGET_PREFIX}:${code}`;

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

export function loadTarget(code: string): number {
  const saved = Number(localStorage.getItem(targetKey(code)));
  return Number.isFinite(saved) && saved >= GRADE_MIN && saved <= GRADE_MAX ? saved : DEFAULT_TARGET;
}

export function saveTarget(code: string, target: number): void {
  localStorage.setItem(targetKey(code), String(target));
}
