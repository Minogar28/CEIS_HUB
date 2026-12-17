import type { Curriculum, KnowledgeArea, Subject } from '@/types/curriculum.types';

const PASSED_SUBJECTS_PREFIX = 'ceis_passed_subjects';

/** Semestres presentes en el pensum, en orden. */
export function semestersOf(subjects: Subject[]): number[] {
  return [...new Set(subjects.map((s) => s.semester))].sort((a, b) => a - b);
}

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Filtra materias por semestre, área y búsqueda (sin distinguir tildes). */
export function filterSubjects(
  subjects: Subject[],
  semester: number | 'all',
  area: KnowledgeArea | 'all',
  searchTerm: string
): Subject[] {
  const needle = normalize(searchTerm.trim());
  return subjects.filter(
    (subj) =>
      (semester === 'all' || subj.semester === semester) &&
      (area === 'all' || subj.area === area) &&
      (!needle ||
        normalize(subj.name).includes(needle) ||
        normalize(subj.code).includes(needle) ||
        normalize(subj.description).includes(needle) ||
        (subj.syllabusSummary ?? []).some((t) => normalize(t).includes(needle)))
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
