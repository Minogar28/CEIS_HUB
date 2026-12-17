import { describe, expect, it } from 'vitest';
import { canManageSeedbed } from '../seedbedPolicy';
import type { User } from '@/types/auth.types';

const user = (overrides: Partial<User> = {}): User => ({
  id: '7',
  firstName: 'Ana',
  lastName: 'Pérez',
  name: 'Ana Pérez',
  email: 'ana@unicartagena.edu.co',
  roles: [],
  permissions: [],
  isSuperadmin: false,
  status: 'active',
  ...overrides,
});

const seedbed = (tutorIds: string[]) => ({
  tutors: tutorIds.map((userId) => ({ userId, name: '', email: '', department: '' })),
});

describe('canManageSeedbed', () => {
  it('superadmin y seedbeds.update gestionan cualquiera', () => {
    expect(canManageSeedbed(user({ isSuperadmin: true }), seedbed([]))).toBe(true);
    expect(canManageSeedbed(user({ permissions: ['seedbeds.update'] }), seedbed([]))).toBe(true);
  });

  it('un tutor con manage_own solo gestiona el suyo', () => {
    const tutor = user({ permissions: ['seedbeds.manage_own'] });
    expect(canManageSeedbed(tutor, seedbed(['7']))).toBe(true);
    expect(canManageSeedbed(tutor, seedbed(['8']))).toBe(false);
  });

  it('sin sesión o sin permisos, no', () => {
    expect(canManageSeedbed(null, seedbed(['7']))).toBe(false);
    expect(canManageSeedbed(user(), seedbed(['7']))).toBe(false);
  });
});
