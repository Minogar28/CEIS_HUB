import { describe, expect, it } from 'vitest';
import type { Subject } from '@/types/curriculum.types';
import { approveSubjects, listNames, missingPrerequisites, passedDependents } from './curriculum';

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

// A -> B -> C, y D exige A y B
const subjects = [subject('A', 1), subject('B', 2, ['A']), subject('C', 3, ['B']), subject('D', 3, ['A', 'B']), subject('E', 3)];

describe('simulador de avance', () => {
  it('dice qué prerrequisitos faltan', () => {
    expect(missingPrerequisites(subjects[3], subjects, []).map((s) => s.code)).toEqual(['A', 'B']);
    expect(missingPrerequisites(subjects[3], subjects, ['A']).map((s) => s.code)).toEqual(['B']);
    expect(missingPrerequisites(subjects[1], subjects, ['A'])).toEqual([]);
  });

  it('al desmarcar una materia encuentra las aprobadas que dependen de ella, también indirectas', () => {
    expect(passedDependents(subjects, 'A', ['A', 'B', 'C']).map((s) => s.code).sort()).toEqual(['B', 'C']);
    expect(passedDependents(subjects, 'B', ['A', 'B'])).toEqual([]);
  });

  it('aprueba un semestre solo con lo que tiene sus prerrequisitos, aunque vengan en el mismo lote', () => {
    const result = approveSubjects(subjects, ['C', 'D', 'E'], ['A']);
    expect(result.added).toEqual(['E']);
    expect(result.blocked.map((b) => [b.subject.code, b.missing.map((m) => m.code)])).toEqual([
      ['C', ['B']],
      ['D', ['B']],
    ]);
    expect(approveSubjects(subjects, ['A', 'B', 'C'], []).added.sort()).toEqual(['A', 'B', 'C']);
  });

  it('enumera nombres en español', () => {
    expect(listNames(subjects.slice(0, 1))).toBe('«Materia A»');
    expect(listNames(subjects.slice(0, 3))).toBe('«Materia A», «Materia B» y «Materia C»');
  });
});
