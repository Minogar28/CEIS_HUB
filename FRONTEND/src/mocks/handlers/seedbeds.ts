import type { ListParams, Paginated } from '@/types/api.types';
import type {
  AddSeedbedMemberPayload,
  Seedbed,
  SeedbedApplication,
  SeedbedApplicationPayload,
  SeedbedFilters,
  SeedbedMember,
  SeedbedPayload,
  SeedbedProject,
  SeedbedProjectPayload,
  SeedbedTutor,
} from '@/types/seedbeds.types';
import { PERMISSIONS } from '@/helpers/permissions';
import { ApiError } from '@/helpers/apiError';
import { slugify } from '@/helpers/utils';
import { collection, delay, mockId, paginate } from '../db';
import { seedApplications, seedSeedbeds } from '../seed';
import { getSessionUserId } from '../session';
import { usersCollection } from './users';

const seedbeds = collection<Seedbed>('seedbeds', seedSeedbeds);
const applications = collection<SeedbedApplication>('seedbed_applications', seedApplications);

/**
 * Rellena con valores por defecto las colecciones que un semillero guardado en
 * localStorage antes de que existieran (esquema de una versión anterior del
 * mock) puede traer ausentes. Se aplica en cada lectura para que ningún
 * componente de la UI tenga que asumir que `tutors`/`members`/`projects`/`tags`
 * están presentes.
 */
function normalize(seedbed: Seedbed): Seedbed {
  return {
    ...seedbed,
    tutors: seedbed.tutors ?? [],
    members: seedbed.members ?? [],
    projects: seedbed.projects ?? [],
    tags: seedbed.tags ?? [],
  };
}

/** Resuelve ids de usuario a tutores embebidos, rechazando los que no existan. */
function resolveTutors(
  userIds: string[],
  departments?: Record<string, string>
): SeedbedTutor[] {
  return userIds.map((userId) => {
    const account = usersCollection.find(userId);
    if (!account) throw new ApiError(`El usuario ${userId} no existe.`, 400, 'TUTOR_NOT_FOUND');
    return {
      userId,
      name: account.name,
      email: account.email,
      department: departments?.[userId],
    };
  });
}

export const seedbedsMock = {
  async list(params: ListParams & SeedbedFilters = {}): Promise<Paginated<Seedbed>> {
    await delay();
    const { researchLine, status, ...listParams } = params;

    let items = seedbeds.all();
    if (researchLine && researchLine !== 'all') {
      items = items.filter((s) => s.researchLine === researchLine);
    }
    if (status && status !== 'all') items = items.filter((s) => s.status === status);

    const result = paginate(items, listParams, ['name', 'acronym', 'description']);
    return { ...result, data: result.data.map(normalize) };
  },

  async get(idOrSlug: string): Promise<Seedbed> {
    await delay(220);
    const found = seedbeds.all().find((s) => s.id === idOrSlug || s.slug === idOrSlug);
    if (!found) throw new ApiError('El semillero solicitado no existe.', 404, 'NOT_FOUND');
    return normalize(found);
  },

  async create(payload: SeedbedPayload): Promise<Seedbed> {
    await delay();
    const slug = slugify(payload.acronym || payload.name);

    if (seedbeds.all().some((s) => s.slug === slug)) {
      throw new ApiError('Ya existe un semillero con esa sigla.', 409, 'SEEDBED_EXISTS', {
        acronym: 'Ya existe un semillero con esa sigla.',
      });
    }

    const { tutorUserIds, tutorDepartments, ...rest } = payload;

    return seedbeds.insert({
      ...rest,
      id: mockId('sem'),
      slug,
      tutors: resolveTutors(tutorUserIds, tutorDepartments),
      members: [],
      projects: [],
      createdAt: new Date().toISOString(),
    });
  },

  async update(id: string, payload: Partial<SeedbedPayload>): Promise<Seedbed> {
    await delay();
    seedbeds.findOrFail(id);

    const { tutorUserIds, tutorDepartments, ...rest } = payload;
    const patch: Partial<Seedbed> = { ...rest, updatedAt: new Date().toISOString() };
    if (tutorUserIds) {
      patch.tutors = resolveTutors(tutorUserIds, tutorDepartments);
    }

    return seedbeds.update(id, patch);
  },

  /**
   * Añade un integrante directamente, sin pasar por el flujo de postulación
   * (por ejemplo, cuando el propio tutor incorpora a alguien a mano).
   */
  async addMember(seedbedId: string, payload: AddSeedbedMemberPayload): Promise<Seedbed> {
    await delay();
    const seedbed = seedbeds.findOrFail(seedbedId);
    const member: SeedbedMember = {
      ...payload,
      id: mockId('mem'),
      joinedAt: new Date().toISOString(),
    };
    return seedbeds.update(seedbedId, { members: [...seedbed.members, member] });
  },

  async removeMember(seedbedId: string, memberId: string): Promise<Seedbed> {
    await delay();
    const seedbed = seedbeds.findOrFail(seedbedId);
    return seedbeds.update(seedbedId, {
      members: seedbed.members.filter((m) => m.id !== memberId),
    });
  },

  async createProject(seedbedId: string, payload: SeedbedProjectPayload): Promise<Seedbed> {
    await delay();
    const seedbed = seedbeds.findOrFail(seedbedId);
    const project: SeedbedProject = { ...payload, id: mockId('proj') };
    return seedbeds.update(seedbedId, { projects: [...seedbed.projects, project] });
  },

  async updateProject(
    seedbedId: string,
    projectId: string,
    payload: Partial<SeedbedProjectPayload>
  ): Promise<Seedbed> {
    await delay();
    const seedbed = seedbeds.findOrFail(seedbedId);
    if (!seedbed.projects.some((p) => p.id === projectId)) {
      throw new ApiError('El proyecto solicitado no existe.', 404, 'NOT_FOUND');
    }
    return seedbeds.update(seedbedId, {
      projects: seedbed.projects.map((p) => (p.id === projectId ? { ...p, ...payload } : p)),
    });
  },

  async deleteProject(seedbedId: string, projectId: string): Promise<Seedbed> {
    await delay();
    const seedbed = seedbeds.findOrFail(seedbedId);
    return seedbeds.update(seedbedId, {
      projects: seedbed.projects.filter((p) => p.id !== projectId),
    });
  },

  async remove(id: string): Promise<void> {
    await delay();
    seedbeds.remove(id);
    // Arrastra las postulaciones asociadas
    applications.replaceAll(applications.all().filter((a) => a.seedbedId !== id));
  },

  async listApplications(
    params: ListParams & { seedbedId?: string; status?: SeedbedApplication['status'] | 'all' } = {}
  ): Promise<Paginated<SeedbedApplication>> {
    await delay();
    const { seedbedId, status, ...listParams } = params;

    let items = applications.all();

    // Un backend real acotaría esta consulta en el servidor según quién llama;
    // el mock replica ese comportamiento leyendo la sesión actual: si la cuenta
    // solo tiene seedbeds.manage_own (no el permiso global), solo ve las
    // postulaciones de SU propio semillero.
    const caller = getSessionUserId() ? usersCollection.find(getSessionUserId()!) : undefined;
    if (caller && !caller.isSuperadmin) {
      const permissions = caller.roles.flatMap((r) => r.permissions);
      const hasGlobalAccess = permissions.includes(PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS);
      if (!hasGlobalAccess) {
        items = items.filter((a) => a.seedbedId === caller.tutoredSeedbedId);
      }
    }

    if (seedbedId) items = items.filter((a) => a.seedbedId === seedbedId);
    if (status && status !== 'all') items = items.filter((a) => a.status === status);

    return paginate(items, listParams, ['applicantName', 'applicantEmail', 'studentCode']);
  },

  async apply(payload: SeedbedApplicationPayload): Promise<SeedbedApplication> {
    await delay(500);
    const seedbed = seedbeds.findOrFail(payload.seedbedId);

    if (seedbed.status !== 'activo') {
      throw new ApiError(
        'Este semillero no está recibiendo postulaciones en este momento.',
        409,
        'SEEDBED_NOT_OPEN'
      );
    }

    const duplicated = applications
      .all()
      .some(
        (a) =>
          a.seedbedId === payload.seedbedId &&
          a.studentCode === payload.studentCode &&
          a.status === 'pendiente'
      );
    if (duplicated) {
      throw new ApiError(
        'Ya tienes una postulación pendiente en este semillero.',
        409,
        'APPLICATION_DUPLICATED'
      );
    }

    if (seedbed.capacity !== null && seedbed.members.length >= seedbed.capacity) {
      throw new ApiError('El semillero alcanzó su cupo máximo.', 409, 'SEEDBED_FULL');
    }

    return applications.insert({
      ...payload,
      id: mockId('post'),
      seedbedName: seedbed.name,
      status: 'pendiente',
      createdAt: new Date().toISOString(),
    });
  },

  async reviewApplication(
    id: string,
    status: 'aprobada' | 'rechazada',
    reviewNote?: string
  ): Promise<SeedbedApplication> {
    await delay();
    const application = applications.findOrFail(id);

    if (application.status !== 'pendiente') {
      throw new ApiError('Esta postulación ya fue revisada.', 409, 'APPLICATION_REVIEWED');
    }

    const reviewed = applications.update(id, {
      status,
      reviewNote,
      reviewedAt: new Date().toISOString(),
    });

    // Al aprobar, el estudiante entra como integrante del semillero
    if (status === 'aprobada') {
      const seedbed = seedbeds.find(application.seedbedId);
      if (seedbed) {
        seedbeds.update(seedbed.id, {
          members: [
            ...seedbed.members,
            {
              id: mockId('mem'),
              name: application.applicantName,
              studentCode: application.studentCode,
              semester: application.semester,
              email: application.applicantEmail,
              role: 'Investigador',
              joinedAt: new Date().toISOString(),
            },
          ],
        });
      }
    }

    return reviewed;
  },
};
