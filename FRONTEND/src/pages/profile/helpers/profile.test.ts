import { describe, expect, it } from 'vitest';
import { wrapText } from '@/helpers/credentialImage';
import type { User } from '@/types/auth.types';
import { toCredential } from './profile';

const user = (extra: Partial<User>): User =>
  ({ id: '1', name: 'Ana Pérez', email: 'ana@unicartagena.edu.co', roles: [], isSuperadmin: false, ...extra }) as User;

describe('toCredential', () => {
  it('no da credencial a una cuenta sin cargo', () => {
    expect(toCredential(user({}))).toBeNull();
  });

  it('usa el cargo y el periodo de quien es del CEIS', () => {
    const credential = toCredential(
      user({
        studentCode: '0222010045',
        ceisMembership: { kind: 'board', title: 'Presidencia', photo: '/api/files/1', period: { name: '2025-2026', startDate: '2025-02-01', endDate: null } },
      })
    );
    expect(credential).toMatchObject({ title: 'Presidencia', period: '2025-2026', idValue: '0222010045', photo: '/api/files/1' });
  });

  it('la da a un superadministrador sin cargo', () => {
    expect(toCredential(user({ isSuperadmin: true }))?.title).toBe('Superadministrador');
  });
});

describe('wrapText', () => {
  const measure = (text: string) => text.length;

  it('parte por palabras y recorta lo que no cabe', () => {
    expect(wrapText(measure, 'uno dos tres', 7, 2)).toEqual(['uno dos', 'tres']);
    expect(wrapText(measure, 'uno dos tres cuatro', 7, 2)).toEqual(['uno dos', 'tres…']);
    expect(wrapText(measure, 'supercalifragil', 6, 1)).toEqual(['super…']);
  });
});
