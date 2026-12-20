import { includesText } from '@/helpers/text';
import type { Curriculum, KnowledgeArea, Subject } from '@/types/curriculum.types';

const PASSED_SUBJECTS_PREFIX = 'ceis_passed_subjects';

/** Semestres presentes en el pensum, en orden. */
export function semestersOf(subjects: Subject[]): number[] {
  return [...new Set(subjects.map((s) => s.semester))].sort((a, b) => a - b);
}

/** Filtra materias por semestre, área y búsqueda (sin distinguir tildes). */
export function filterSubjects(
  subjects: Subject[],
  semester: number | 'all',
  area: KnowledgeArea | 'all',
  searchTerm: string
): Subject[] {
  return subjects.filter(
    (subj) =>
      (semester === 'all' || subj.semester === semester) &&
      (area === 'all' || subj.area === area) &&
      includesText(searchTerm, subj.name, subj.code, subj.description, ...(subj.syllabusSummary ?? []))
  );
}

/** Agrupa materias por semestre, solo con los semestres que tienen materias. */
export function groupBySemester(subjects: Subject[]): [number, Subject[]][] {
  const groups = new Map<number, Subject[]>();
  subjects.forEach((subj) => {
    if (!groups.has(subj.semester)) groups.set(subj.semester, []);
    groups.get(subj.semester)!.push(subj);
  });
  return [...groups.entries()].sort(([a], [b]) => a - b);
}

export function countApprovedCredits(subjects: Subject[], passedCodes: string[]): number {
  const passed = new Set(passedCodes);
  return subjects.filter((s) => passed.has(s.code)).reduce((acc, s) => acc + s.credits, 0);
}

export const totalCredits = (subjects: Subject[]) => subjects.reduce((acc, s) => acc + s.credits, 0);

/** Pensum por defecto: el vigente más reciente; si no hay vigentes, el más reciente. */
export function pickDefaultCurriculum(list: Curriculum[]): Curriculum | undefined {
  const byYear = [...list].sort((a, b) => b.year - a.year);
  return byYear.find((c) => c.isCurrent) ?? byYear[0];
}

/** El avance del simulador se guarda por pensum: las materias de dos versiones no se mezclan. */
const storageKey = (curriculumCode: string) => `${PASSED_SUBJECTS_PREFIX}:${curriculumCode}`;

export function loadPassedSubjects(curriculumCode: string): string[] {
  try {
    const saved = localStorage.getItem(storageKey(curriculumCode));
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function savePassedSubjects(curriculumCode: string, codes: string[]): void {
  localStorage.setItem(storageKey(curriculumCode), JSON.stringify(codes));
}

export function clearPassedSubjects(curriculumCode: string): void {
  localStorage.removeItem(storageKey(curriculumCode));
}

/** Prerrequisitos de la materia (del mismo pensum) que aún no están aprobados. */
export function missingPrerequisites(subject: Subject, subjects: Subject[], passedCodes: Iterable<string>): Subject[] {
  const passed = new Set(passedCodes);
  return subject.prerequisites
    .filter((code) => !passed.has(code))
    .map((code) => subjects.find((s) => s.code === code))
    .filter((s): s is Subject => Boolean(s));
}

/** Materias aprobadas que dependen (directa o indirectamente) de `code`: hay que desmarcarlas con ella. */
export function passedDependents(subjects: Subject[], code: string, passedCodes: Iterable<string>): Subject[] {
  const passed = new Set(passedCodes);
  const found = new Map<string, Subject>();
  const stack = [code];
  while (stack.length) {
    const current = stack.pop()!;
    for (const s of subjects) {
      if (s.prerequisites.includes(current) && passed.has(s.code) && !found.has(s.code)) {
        found.set(s.code, s);
        stack.push(s.code);
      }
    }
  }
  return [...found.values()];
}

/**
 * Aprueba varias materias a la vez respetando los prerrequisitos: una materia entra si sus
 * prerrequisitos ya estaban aprobados o se aprueban en el mismo lote. Devuelve el nuevo
 * avance y las que no se pudieron aprobar, con lo que les falta.
 */
export function approveSubjects(subjects: Subject[], codes: string[], passedCodes: string[]) {
  const passed = new Set(passedCodes);
  let pending = subjects.filter((s) => codes.includes(s.code) && !passed.has(s.code));
  for (let changed = true; changed; ) {
    changed = false;
    pending = pending.filter((s) => {
      if (missingPrerequisites(s, subjects, passed).length) return true;
      passed.add(s.code);
      changed = true;
      return false;
    });
  }
  return {
    codes: [...passed],
    added: [...passed].filter((c) => !passedCodes.includes(c)),
    blocked: pending.map((subject) => ({ subject, missing: missingPrerequisites(subject, subjects, passed) })),
  };
}

/** «A», «A» y «B», «A», «B» y «C». */
export function listNames(subjects: Subject[]): string {
  const names = subjects.map((s) => `«${s.name}»`);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}` : (names[0] ?? '');
}
