import type { ListParams, Paginated } from '@/types/api.types';
import type {
  CreateUserPayload,
  Role,
  UpdateUserPayload,
  UserAccount,
  UserFilters,
} from '@/types/security.types';
import { ApiError } from '@/helpers/apiError';
import { collection, delay, mockId, paginate } from '../db';
import { seedUsers } from '../seed';
import { rolesCollection } from './roles';

export const usersCollection = collection<UserAccount>('users', seedUsers);

/** Resuelve ids de rol a objetos Role, rechazando los que no existan. */
function resolveRoles(roleIds: string[]): Role[] {
  const all = rolesCollection.all();
  return roleIds.map((id) => {
    const role = all.find((r) => r.id === id);
    if (!role) throw new ApiError(`El rol ${id} no existe.`, 400, 'ROLE_NOT_FOUND');
    return role;
  });
}

/** Recalcula usersCount de cada rol; el backend lo hará con un COUNT. */
function syncRoleCounts(): void {
  const users = usersCollection.all();
  rolesCollection.replaceAll(
    rolesCollection.all().map((role) => ({
      ...role,
      usersCount: users.filter((u) => u.roles.some((r) => r.id === role.id)).length,
    }))
  );
}

export const usersMock = {
  async list(params: ListParams & UserFilters = {}): Promise<Paginated<UserAccount>> {
    await delay();
    const { status, roleId, ...listParams } = params;

    let items = usersCollection.all();
    if (status && status !== 'all') items = items.filter((u) => u.status === status);
    if (roleId && roleId !== 'all') {
      items = items.filter((u) => u.roles.some((r) => r.id === roleId));
    }

    return paginate(items, listParams, ['name', 'email', 'studentCode']);
  },

  async get(id: string): Promise<UserAccount> {
    await delay(180);
    return usersCollection.findOrFail(id);
  },

  async create(payload: CreateUserPayload): Promise<UserAccount> {
    await delay();
    const email = payload.email.trim().toLowerCase();

    if (usersCollection.all().some((u) => u.email.toLowerCase() === email)) {
      throw new ApiError('Ya existe una cuenta con ese correo.', 409, 'EMAIL_TAKEN', {
        email: 'Ya existe una cuenta con ese correo.',
      });
    }

    const created = usersCollection.insert({
      id: mockId('usr'),
      name: payload.name,
      email,
      studentCode: payload.studentCode,
      semester: payload.semester,
      status: payload.status,
      roles: resolveRoles(payload.roleIds),
      isSuperadmin: false,
      createdAt: new Date().toISOString(),
    });

    syncRoleCounts();
    return created;
  },

  async update(id: string, payload: UpdateUserPayload): Promise<UserAccount> {
    await delay();
    const user = usersCollection.findOrFail(id);

    if (payload.email) {
      const email = payload.email.trim().toLowerCase();
      const taken = usersCollection
        .all()
        .some((u) => u.id !== id && u.email.toLowerCase() === email);
      if (taken) {
        throw new ApiError('Ya existe una cuenta con ese correo.', 409, 'EMAIL_TAKEN', {
          email: 'Ya existe una cuenta con ese correo.',
        });
      }
    }

    const { roleIds, ...rest } = payload;
    const patch: Partial<UserAccount> = { ...rest, updatedAt: new Date().toISOString() };

    if (roleIds) {
      // Un superadministrador no puede quedarse sin su rol desde este formulario
      if (user.isSuperadmin && !roleIds.includes('rol_superadmin')) {
        throw new ApiError(
          'No se puede retirar el rol de superadministrador a esta cuenta.',
          403,
          'SUPERADMIN_PROTECTED'
        );
      }
      patch.roles = resolveRoles(roleIds);
    }

    const updated = usersCollection.update(id, patch);
    syncRoleCounts();
    return updated;
  },

  async remove(id: string): Promise<void> {
    await delay();
    const user = usersCollection.findOrFail(id);

    if (user.isSuperadmin) {
      throw new ApiError(
        'La cuenta de superadministrador no se puede eliminar.',
        403,
        'SUPERADMIN_PROTECTED'
      );
    }

    usersCollection.remove(id);
    syncRoleCounts();
  },
};
