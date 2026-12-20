const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const seedbedRepository = require('../../Repositories/Seedbed');
const applicationRepository = require('../../Repositories/SeedbedApplication');
const { toApplicationDto } = require('../../Mappers/seedbed');
const policy = require('./policy');

/** Postulaciones a los semilleros: listado del panel, formulario público y revisión del tutor. */

const APPLICATION_SORTABLE = { createdAt: 'createdAt', applicantName: 'applicantName', status: 'status', semester: 'semester', shift: 'shift' };
const NOT_FOUND = () => AppError.notFound('El semillero solicitado no existe.');

const listApplications = async (query, actor) => {
  const params = parseListParams(query, { sortable: APPLICATION_SORTABLE, defaultSort: 'createdAt' });
  if (!query.sortBy) params.order = [['createdAt', 'DESC']];
  const result = await applicationRepository.list({
    companyId: actor.companyId,
    search: params.search,
    seedbedId: isFilterSet(query.seedbedId) ? query.seedbedId : undefined,
    status: isFilterSet(query.status) ? query.status : undefined,
    shift: isFilterSet(query.shift) ? query.shift : undefined,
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

/**
 * Al aprobar, el estudiante entra como integrante en la MISMA transacción. La fila de la
 * postulación se bloquea al leerla: si llegan a la vez «aprobar» y «rechazar», la segunda
 * espera, ve el estado ya cambiado y recibe 409 (no quedan datos contradictorios).
 */
const reviewApplication = async (id, { status, reviewNote }, actor) =>
  sequelize.transaction(async (transaction) => {
    const application = await applicationRepository.lockById(id, actor.companyId, transaction);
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
            shift: application.shift,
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
    application.seedbed = await seedbedRepository.findById(application.seedbedId, actor.companyId, { transaction });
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

module.exports = { listApplications, apply, reviewApplication };
