import { SUBJECTS_DATA } from '@/mocks/curriculumData';
import type { KnowledgeArea, Subject } from '@/types/curriculum.types';

export const PASSED_SUBJECTS_KEY = 'ceis_passed_subjects';

export const SEMESTERS = Array.from({ length: 10 }, (_, i) => i + 1);

/** Filtra materias por semestre, área de conocimiento y término de búsqueda. */
export function filterSubjects(
  subjects: Subject[],
  semester: number | 'all',
  area: KnowledgeArea | 'all',
  searchTerm: string
): Subject[] {
  const needle = searchTerm.toLowerCase();
  return subjects.filter(
    (subj) =>
      (semester === 'all' || subj.semester === semester) &&
      (area === 'all' || subj.area === area) &&
      (subj.name.toLowerCase().includes(needle) ||
        subj.code.includes(searchTerm) ||
        subj.description.toLowerCase().includes(needle))
  );
}

/** Agrupa materias por semestre (1..10) para la visualización en secciones. */
export function groupBySemester(subjects: Subject[]): Record<number, Subject[]> {
  const groups: Record<number, Subject[]> = Object.fromEntries(
    SEMESTERS.map((sem) => [sem, [] as Subject[]])
  );
  subjects.forEach((subj) => {
    groups[subj.semester]?.push(subj);
  });
  return groups;
}

export function getSubjectByCode(code: string): Subject | undefined {
  return SUBJECTS_DATA.find((s) => s.code === code);
}

export function countApprovedCredits(passedCodes: string[]): number {
  return SUBJECTS_DATA.filter((s) => passedCodes.includes(s.code)).reduce(
    (acc, s) => acc + s.credits,
    0
  );
}

export function loadPassedSubjects(): string[] {
  try {
    const saved = localStorage.getItem(PASSED_SUBJECTS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function savePassedSubjects(codes: string[]): void {
  localStorage.setItem(PASSED_SUBJECTS_KEY, JSON.stringify(codes));
}

export function clearPassedSubjects(): void {
  localStorage.removeItem(PASSED_SUBJECTS_KEY);
}
