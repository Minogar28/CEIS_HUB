import { describe, expect, it } from 'vitest';
import type { SemesterRepresentative } from '@/types/ceis.types';
import type { UserAccount } from '@/types/security.types';
import { accountToRepresentative, bySemester } from './ceis';

const rep = (id: string, semester: number, shift: 'day' | 'night') =>
  ({ id, semester, shift, name: id, isActive: true }) as SemesterRepresentative;

describe('bySemester', () => {
  const reps = [rep('a', 2, 'day'), rep('b', 2, 'day'), rep('c', 2, 'night'), rep('d', 2, 'night')];

  it('devuelve los diez semestres, también los vacíos', () => {
    const rows = bySemester(reps, 'all');
    expect(rows).toHaveLength(10);
    expect(rows[0]).toEqual({ semester: 1, representatives: [], free: 8 });
    expect(rows[1].representatives).toHaveLength(4);
  });

  it('cuenta los cupos con ambas jornadas aunque se filtre una', () => {
    const second = bySemester(reps, 'night')[1];
    expect(second.representatives.map((r) => r.id)).toEqual(['c', 'd']);
    expect(second.free).toBe(4);
  });
});

describe('accountToRepresentative', () => {
  const user = { name: 'Ana Pérez', email: 'ana@unicartagena.edu.co', studentCode: '0222010001', semester: 4, shift: 'night' } as UserAccount;

  it('llena el formulario con los datos de la cuenta', () => {
    expect(accountToRepresentative(user, [])).toEqual({
      name: 'Ana Pérez',
      email: 'ana@unicartagena.edu.co',
      studentCode: '0222010001',
      photo: '',
      semester: '4',
      shift: 'night',
    });
  });

  it('respeta el semestre elegido si el de la cuenta está completo o no existe, y descarta códigos inválidos', () => {
    expect(accountToRepresentative(user, [4])).not.toHaveProperty('semester');
    expect(accountToRepresentative({ ...user, semester: 11 }, [])).not.toHaveProperty('semester');
    expect(accountToRepresentative({ ...user, semester: undefined, shift: undefined, studentCode: '12' }, [])).toEqual({
      name: 'Ana Pérez',
      email: 'ana@unicartagena.edu.co',
      studentCode: '',
      photo: '',
    });
  });
});
