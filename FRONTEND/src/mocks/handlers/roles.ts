import type { ListParams, Paginated } from '@/types/api.types';
import type { CreateRolePayload, Role, UpdateRolePayload } from '@/types/security.types';
import { ApiError } from '@/helpers/apiError';
import { slugify } from '@/helpers/utils';
import { collection, delay, mockId, paginate } from '../db';
import { seedRoles } from '../seed';

export const rolesCollection = collection<Role>('roles', seedRoles);

export const rolesMock = {
  async list(params: ListParams = {}): Promise<Paginated<Role>> {
    await delay();
    return paginate(rolesCollection.all(), params, ['name', 'slug', 'description']);
  },

  /** Listado completo sin paginar, para poblar selects. */
  async listAll(): Promise<Role[]> {
    await delay(160);
    return rolesCollection.all();
  },

  async get(id: string): Promise<Role> {
    await delay(180);
    return rolesCollection.findOrFail(id);
  },

  async create(payload: CreateRolePayload): Promise<Role> {
    await delay();
    const slug = slugify(payload.name);

    if (rolesCollection.all().some((r) => r.slug === slug)) {
      throw new ApiError('Ya existe un rol con ese nombre.', 409, 'ROLE_EXISTS', {
        name: 'Ya existe un rol con ese nombre.',
      });
    }

    return rolesCollection.insert({
      id: mockId('rol'),
      slug,
      name: payload.name,
      description: payload.description,
      permissions: payload.permissions,
      isSystem: false,
      usersCount: 0,
      createdAt: new Date().toISOString(),
    });
  },

  async update(id: string, payload: UpdateRolePayload): Promise<Role> {
    await delay();
    const role = rolesCollection.findOrFail(id);

    // Los roles de sistema conservan su nombre; solo se ajustan permisos y descripción
    const patch: Partial<Role> = {
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    if (role.isSystem) delete patch.name;

    return rolesCollection.update(id, patch);
  },

  async remove(id: string): Promise<void> {
    await delay();
    const role = rolesCollection.findOrFail(id);

    if (role.isSystem) {
      throw new ApiError('Los roles del sistema no se pueden eliminar.', 403, 'ROLE_PROTECTED');
    }
    if (role.usersCount && role.usersCount > 0) {
      throw new ApiError(
        'No se puede eliminar un rol que tiene usuarios asignados.',
        409,
        'ROLE_IN_USE'
      );
    }

    rolesCollection.remove(id);
  },
};
