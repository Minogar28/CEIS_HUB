const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const media = require('../MediaFile');
const slugify = require('../../Shared/slugify');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS } = require('../../Shared/permissions');
const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const seedbedRepository = require('../../Repositories/Seedbed');
const applicationRepository = require('../../Repositories/SeedbedApplication');
const userRepository = require('../../Repositories/User');
const { toSeedbedDto, toApplicationDto } = require('../../Mappers/seedbed');
const policy = require('./policy');

const SORTABLE = { name: 'name', acronym: 'acronym', researchLine: 'researchLine', status: 'status', createdAt: 'createdAt' };
const APPLICATION_SORTABLE = { createdAt: 'createdAt', applicantName: 'applicantName', status: 'status' };

const NOT_FOUND = () => AppError.notFound('El semillero solicitado no existe.');

const companyOf = (actor) => (actor ? actor.companyId : config.companyId);

const loadDto = async (id, transaction) => toSeedbedDto(await seedbedRepository.findDetail({ id }, { transaction }));

/** Carga el semillero y verifica que el actor pueda administrarlo (403 si no). */
const getManageable = async (id, actor, transaction) => {
  const seedbed = await seedbedRepository.findById(id, actor.companyId, { transaction });
  if (!seedbed) throw NOT_FOUND();
  if (!policy.canManageSeedbed(actor, seedbed.id)) {
    throw AppError.forbidden('Solo puedes administrar el semillero del que eres tutor.', 'NOT_SEEDBED_TUTOR');
  }
  return seedbed;
};

/** Payload API → atributos del modelo (líder aplanado). */
const toAttributes = (payload) => {
  const { leader, tutorUserIds, tutorDepartments, ...rest } = payload;
  const attrs = { ...rest };
  if (leader) {
    attrs.leaderName = leader.name;
    attrs.leaderStudentCode = leader.studentCode;
    attrs.leaderEmail = leader.email;
  }
  if (attrs.foundedAt) attrs.foundedAt = attrs.foundedAt.slice(0, 10);
  return attrs;
};

/**
 * Valida y prepara la lista de tutores: los usuarios deben existir en la empresa y
 * no tutorar otro semillero (un docente = un semillero).
 */
const resolveTutors = async (userIds, departments = {}, actor, seedbedId, transaction) => {
  const ids = [...new Set(userIds.map(Number))];
  for (const userId of ids) {
    const user = await userRepository.findById(userId, { transaction });
    if (!user || user.companyId !== actor.companyId) {
      throw AppError.badRequest(`El usuario ${userId} no existe.`, 'TUTOR_NOT_FOUND', { tutorUserIds: 'Alguno de los tutores no existe.' });
    }
  }
  const elsewhere = await seedbedRepository.findTutorshipsElsewhere(ids, seedbedId, { transaction });
  if (elsewhere.length) {
    throw AppError.conflict('Alguno de los docentes ya es tutor de otro semillero.', 'TUTOR_ALREADY_ASSIGNED', {
      tutorUserIds: 'Un docente solo puede tutorar un semillero.',
    });
  }
  return ids.map((userId) => ({ userId, department: departments[String(userId)] || null }));
};

const assertSlugFree = async (slug, actor, excludeId, transaction) => {
  const existing = await seedbedRepository.findBySlug(slug, actor.companyId, { transaction });
  if (existing && existing.id !== excludeId) {
    throw AppError.conflict('Ya existe un semillero con esa sigla.', 'SEEDBED_EXISTS', { acronym: 'Ya existe un semillero con esa sigla.' });
  }
};

// ─── Semilleros ─────────────────────────────────────────────────────────────

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'name' });
  const result = await seedbedRepository.list({
    companyId: companyOf(actor),
    search: params.search,
    researchLine: isFilterSet(query.researchLine) ? query.researchLine : undefined,
    status: isFilterSet(query.status) ? query.status : undefined,
    order: params.order,
    limit: params.limit,
    offset: params.offset,
  });
  return toPaginated(result, params, toSeedbedDto);
};

/** Acepta id numérico o slug. */
const get = async (idOrSlug, actor) => {
  const where = /^\d+$/.test(String(idOrSlug)) ? { id: Number(idOrSlug) } : { slug: String(idOrSlug).toLowerCase() };
  const seedbed = await seedbedRepository.findDetail({ ...where, companyId: companyOf(actor) });
  if (!seedbed) throw NOT_FOUND();
  return toSeedbedDto(seedbed);
};

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const slug = slugify(payload.acronym || payload.name);
    await assertSlugFree(slug, actor, null, transaction);
    const seedbed = await seedbedRepository.create(
      { ...toAttributes(payload), slug, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    const tutors = await resolveTutors(payload.tutorUserIds || [], payload.tutorDepartments, actor, seedbed.id, transaction);
    await seedbedRepository.replaceTutors(seedbed.id, tutors, { transaction });
    await audit.log({ actor, action: 'seedbeds.create', entity: 'seedbeds', entityId: seedbed.id, transaction });
    return loadDto(seedbed.id, transaction);
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await getManageable(id, actor, transaction);
    const isGlobal = actor.isSuperadmin || hasPermission(actor, PERMISSIONS.SEEDBEDS_UPDATE);

    // Un tutor no puede reasignar tutores (se quitaría o daría acceso a terceros)
    if (payload.tutorUserIds && !isGlobal) {
      throw AppError.forbidden('Solo la administración puede cambiar los tutores del semillero.', 'TUTORS_PROTECTED');
    }

    const attrs = toAttributes(payload);
    if (payload.acronym && payload.acronym !== seedbed.acronym) {
      attrs.slug = slugify(payload.acronym);
      await assertSlugFree(attrs.slug, actor, seedbed.id, transaction);
    }
    const previousLogo = seedbed.logoUrl;
    await seedbedRepository.update(seedbed, { ...attrs, updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousLogo], [seedbed.logoUrl], transaction);

    if (payload.tutorUserIds) {
      const tutors = await resolveTutors(payload.tutorUserIds, payload.tutorDepartments, actor, seedbed.id, transaction);
      await seedbedRepository.replaceTutors(seedbed.id, tutors, { transaction });
    }
    await audit.log({
      actor,
      action: 'seedbeds.update',
      entity: 'seedbeds',
      entityId: seedbed.id,
      metadata: { fields: Object.keys(payload) },
      transaction,
    });
    return loadDto(seedbed.id, transaction);
  });

/** Borra en cascada tutorías, integrantes, proyectos y postulaciones (FK ON DELETE CASCADE). */
const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await seedbedRepository.findById(id, actor.companyId, { transaction });
    if (!seedbed) throw NOT_FOUND();
    await seedbedRepository.destroy(seedbed, { transaction });
    await media.releaseImages([seedbed.logoUrl], [], transaction);
    await media.removeAttachmentsOf('seedbeds', seedbed.id, transaction);
    await audit.log({ actor, action: 'seedbeds.delete', entity: 'seedbeds', entityId: seedbed.id, metadata: { name: seedbed.name }, transaction });
  });

// ─── Integrantes ────────────────────────────────────────────────────────────

const addMember = async (seedbedId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await getManageable(seedbedId, actor, transaction);
    await seedbedRepository.lockById(seedbed.id, transaction);
    if (await seedbedRepository.findMember(seedbed.id, payload.studentCode, { transaction })) {
      throw AppError.conflict('Ese estudiante ya es integrante del semillero.', 'ALREADY_MEMBER', { studentCode: 'Ya es integrante.' });
    }
    if (seedbed.capacity !== null && (await seedbedRepository.countMembers(seedbed.id, { transaction })) >= seedbed.capacity) {
      throw AppError.conflict('El semillero alcanzó su cupo máximo.', 'SEEDBED_FULL');
    }
    const member = await seedbedRepository.createMember({ ...payload, seedbedId: seedbed.id }, { transaction });
    await audit.log({ actor, action: 'seedbeds.members.add', entity: 'seedbeds', entityId: seedbed.id, metadata: { memberId: member.id }, transaction });
    return loadDto(seedbed.id, transaction);
  });

const removeMember = async (seedbedId, memberId, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await getManageable(seedbedId, actor, transaction);
    const member = await seedbedRepository.findMemberById(seedbed.id, memberId, { transaction });
    if (!member) throw AppError.notFound('El integrante no pertenece a este semillero.');
    await seedbedRepository.destroyMember(member, { transaction });
    await audit.log({ actor, action: 'seedbeds.members.remove', entity: 'seedbeds', entityId: seedbed.id, metadata: { memberId }, transaction });
    return loadDto(seedbed.id, transaction);
  });

// ─── Proyectos ──────────────────────────────────────────────────────────────

const createProject = async (seedbedId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await getManageable(seedbedId, actor, transaction);
    const project = await seedbedRepository.createProject({ ...payload, seedbedId: seedbed.id }, { transaction });
    await audit.log({ actor, action: 'seedbeds.projects.create', entity: 'seedbeds', entityId: seedbed.id, metadata: { projectId: project.id }, transaction });
    return loadDto(seedbed.id, transaction);
  });

const updateProject = async (seedbedId, projectId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await getManageable(seedbedId, actor, transaction);
    const project = await seedbedRepository.findProject(seedbed.id, projectId, { transaction });
    if (!project) throw AppError.notFound('El proyecto solicitado no existe.');
    await seedbedRepository.updateProject(project, payload, { transaction });
    await audit.log({ actor, action: 'seedbeds.projects.update', entity: 'seedbeds', entityId: seedbed.id, metadata: { projectId }, transaction });
    return loadDto(seedbed.id, transaction);
  });

const deleteProject = async (seedbedId, projectId, actor) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await getManageable(seedbedId, actor, transaction);
    const project = await seedbedRepository.findProject(seedbed.id, projectId, { transaction });
    if (!project) throw AppError.notFound('El proyecto solicitado no existe.');
    await seedbedRepository.destroyProject(project, { transaction });
    await audit.log({ actor, action: 'seedbeds.projects.delete', entity: 'seedbeds', entityId: seedbed.id, metadata: { projectId }, transaction });
    return loadDto(seedbed.id, transaction);
  });

// ─── Postulaciones ──────────────────────────────────────────────────────────

const listApplications = async (query, actor) => {
  const params = parseListParams(query, { sortable: APPLICATION_SORTABLE, defaultSort: 'createdAt' });
  if (!query.sortBy) params.order = [['createdAt', 'DESC']];
  const result = await applicationRepository.list({
    companyId: actor.companyId,
    search: params.search,
    seedbedId: isFilterSet(query.seedbedId) ? query.seedbedId : undefined,
    status: isFilterSet(query.status) ? query.status : undefined,
    restrictToSeedbedId: policy.hasGlobalApplicationsAccess(actor) ? undefined : actor.tutoredSeedbedId,
    order: params.order,
    limit: params.limit,
    offset: params.offset,
  });
  return toPaginated(result, params, toApplicationDto);
};

/** Público: formulario de postulación. */
const apply = async (seedbedId, payload) =>
  sequelize.transaction(async (transaction) => {
    const seedbed = await seedbedRepository.findById(seedbedId, config.companyId, { transaction });
    if (!seedbed) throw NOT_FOUND();
    await seedbedRepository.lockById(seedbed.id, transaction);

    if (seedbed.status !== 'activo') {
      throw AppError.conflict('Este semillero no está recibiendo postulaciones en este momento.', 'SEEDBED_NOT_OPEN');
    }
    if (await applicationRepository.findPending(seedbed.id, payload.studentCode, { transaction })) {
      throw AppError.conflict('Ya tienes una postulación pendiente en este semillero.', 'APPLICATION_DUPLICATED');
    }
    if (await seedbedRepository.findMember(seedbed.id, payload.studentCode, { transaction })) {
      throw AppError.conflict('Ya eres integrante de este semillero.', 'ALREADY_MEMBER');
    }
    if (seedbed.capacity !== null && (await seedbedRepository.countMembers(seedbed.id, { transaction })) >= seedbed.capacity) {
      throw AppError.conflict('El semillero alcanzó su cupo máximo.', 'SEEDBED_FULL');
    }

    const application = await applicationRepository.create(
      { ...payload, seedbedId: seedbed.id, status: 'pendiente', companyId: seedbed.companyId },
      { transaction }
    );
    application.seedbed = seedbed;
    return toApplicationDto(application);
  });

/** Al aprobar, el estudiante entra como integrante en la MISMA transacción. */
const reviewApplication = async (id, { status, reviewNote }, actor) =>
  sequelize.transaction(async (transaction) => {
    const application = await applicationRepository.findById(id, actor.companyId, { transaction });
    if (!application) throw AppError.notFound('La postulación no existe.');
    if (!policy.canReviewApplications(actor, application.seedbedId)) {
      throw AppError.forbidden('Solo puedes revisar postulaciones de tu semillero.', 'NOT_SEEDBED_TUTOR');
    }
    if (application.status !== 'pendiente') {
      throw AppError.conflict('Esta postulación ya fue revisada.', 'APPLICATION_REVIEWED');
    }

    if (status === 'aprobada') {
      const seedbed = await seedbedRepository.lockById(application.seedbedId, transaction);
      if (seedbed.capacity !== null && (await seedbedRepository.countMembers(seedbed.id, { transaction })) >= seedbed.capacity) {
        throw AppError.conflict('El semillero alcanzó su cupo máximo.', 'SEEDBED_FULL');
      }
      if (!(await seedbedRepository.findMember(seedbed.id, application.studentCode, { transaction }))) {
        await seedbedRepository.createMember(
          {
            seedbedId: seedbed.id,
            name: application.applicantName,
            studentCode: application.studentCode,
            semester: application.semester,
            email: application.applicantEmail,
            role: 'Investigador',
          },
          { transaction }
        );
      }
    }

    await applicationRepository.update(
      application,
      { status, reviewNote: reviewNote || null, reviewedAt: new Date(), reviewedBy: actor.id },
      { transaction }
    );
    await audit.log({
      actor,
      action: 'seedbeds.applications.review',
      entity: 'seedbed_applications',
      entityId: application.id,
      metadata: { status },
      transaction,
    });
    return toApplicationDto(application);
  });

module.exports = {
  list,
  get,
  create,
  update,
  remove,
  addMember,
  removeMember,
  createProject,
  updateProject,
  deleteProject,
  listApplications,
  apply,
  reviewApplication,
};
