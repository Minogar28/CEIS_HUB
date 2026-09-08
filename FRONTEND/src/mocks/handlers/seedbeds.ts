import type { ListParams, Paginated } from '@/types/api.types';
import type {
  Seedbed,
  SeedbedApplication,
  SeedbedApplicationPayload,
  SeedbedFilters,
  SeedbedPayload,
} from '@/types/seedbed.types';
import { ApiError } from '@/lib/apiError';
import { slugify } from '@/lib/utils';
import { collection, delay, mockId, paginate } from '../db';
import { seedApplications, seedSeedbeds } from '../seed';

const seedbeds = collection<Seedbed>('seedbeds', seedSeedbeds);
const applications = collection<SeedbedApplication>('seedbed_applications', seedApplications);

export const seedbedsMock = {
  async list(params: ListParams & SeedbedFilters = {}): Promise<Paginated<Seedbed>> {
    await delay();
    const { researchLine, status, ...listParams } = params;

    let items = seedbeds.all();
    if (researchLine && researchLine !== 'all') {
      items = items.filter((s) => s.researchLine === researchLine);
    }
    if (status && status !== 'all') items = items.filter((s) => s.status === status);

    return paginate(items, listParams, ['name', 'acronym', 'description']);
  },

  async get(idOrSlug: string): Promise<Seedbed> {
    await delay(220);
    const found = seedbeds.all().find((s) => s.id === idOrSlug || s.slug === idOrSlug);
    if (!found) throw new ApiError('El semillero solicitado no existe.', 404, 'NOT_FOUND');
    return found;
  },

  async create(payload: SeedbedPayload): Promise<Seedbed> {
    await delay();
    const slug = slugify(payload.acronym || payload.name);

    if (seedbeds.all().some((s) => s.slug === slug)) {
      throw new ApiError('Ya existe un semillero con esa sigla.', 409, 'SEEDBED_EXISTS', {
        acronym: 'Ya existe un semillero con esa sigla.',
      });
    }

    return seedbeds.insert({
      ...payload,
      id: mockId('sem'),
      slug,
      members: [],
      projects: [],
      createdAt: new Date().toISOString(),
    });
  },

  async update(id: string, payload: Partial<SeedbedPayload>): Promise<Seedbed> {
    await delay();
    seedbeds.findOrFail(id);
    return seedbeds.update(id, { ...payload, updatedAt: new Date().toISOString() });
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
