import { describe, expect, it } from 'vitest';
import type { SemesterRepresentative } from '@/types/ceis.types';
import { bySemester } from './ceis';

const rep = (id: string, semester: number, shift: 'day' | 'night') =>
  ({ id, semester, shift, name: id, isActive: true }) as SemesterRepresentative;

describe('bySemester', () => {
  const reps = [rep('a', 2, 'day'), rep('b', 2, 'day'), rep('c', 2, 'night'), rep('d', 2, 'night')];

  it('devuelve los diez semestres, también los vacíos', () => {
    const rows = bySemester(reps, 'all');
    expect(rows).toHaveLength(10);
    expect(rows[0]).toEqual({ semester: 1, representatives: [], free: 4 });
    expect(rows[1].representatives).toHaveLength(4);
  });

  it('cuenta los cupos con ambas jornadas aunque se filtre una', () => {
    const second = bySemester(reps, 'night')[1];
    expect(second.representatives.map((r) => r.id)).toEqual(['c', 'd']);
    expect(second.free).toBe(0);
  });
});
