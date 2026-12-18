const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const media = require('../MediaFile');
const periods = require('../BoardPeriod');
const { listVisible } = require('../BoardPeriod/visibility');
const repository = require('../../Repositories/SemesterRepresentative');
const periodRepository = require('../../Repositories/BoardPeriod');
const { toRepresentativeDto } = require('../../Mappers/boardMember');
const accounts = require('../MemberAccount');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');

const privateDto = (r, extra = {}) => ({ ...toRepresentativeDto(r, { withAccount: true }), ...extra });

/** Crea o vincula la cuenta del representante y la guarda en el registro. */
const syncAccount = async (rep, actor, transaction) => {
  const { userId, created } = await accounts.linkAccount(rep, actor, transaction);
  if (userId !== rep.userId) await repository.update(rep, { userId }, { transaction });
  return created;
};

const toAttributes = ({ photo, ...rest }) => ({ ...rest, ...(photo !== undefined ? { photoUrl: photo } : {}) });

const getOrFail = async (id, companyId, options) => {
  const rep = await repository.findById(id, companyId, options);
  if (!rep) throw AppError.notFound('El representante no existe.');
  return rep;
};

/** Representantes por semestre en un periodo, entre las dos jornadas. Copia en FRONTEND/src/types/ceis.types.ts */
const MAX_PER_SEMESTER = 4;

const assertSlot = async (periodId, semester, transaction, exceptId) => {
  // Sin el bloqueo, dos altas a la vez verían el mismo cupo libre
  await periodRepository.lock(periodId, transaction);
  if ((await repository.countBySemester(periodId, semester, { exceptId, transaction })) < MAX_PER_SEMESTER) return;
  const message = `El ${semester}° semestre ya tiene ${MAX_PER_SEMESTER} representantes en este periodo.`;
  throw AppError.conflict(message, 'SEMESTER_FULL', { semester: message });
};

const list = async (query, actor) => {
  const withAccount = hasPermission(actor, P.CEIS_MEMBERS_READ);
  return (await listVisible(repository, query, actor)).map((r) => toRepresentativeDto(r, { withAccount }));
};

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const periodId = await periods.resolvePeriodId(payload.periodId, actor.companyId, transaction);
    await assertSlot(periodId, payload.semester, transaction);
    const rep = await repository.create({ ...toAttributes(payload), periodId, companyId: actor.companyId, createdBy: actor.id }, { transaction });
    const accountCreated = await syncAccount(rep, actor, transaction);
    await audit.log({ actor, action: 'ceis_members.create_representative', entity: 'semester_representatives', entityId: rep.id, transaction });
    return privateDto(rep, { accountCreated });
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const rep = await getOrFail(id, actor.companyId, { transaction });
    if (payload.periodId) await periods.getOrFail(payload.periodId, actor.companyId, { transaction });
    const target = { periodId: payload.periodId ?? rep.periodId, semester: payload.semester ?? rep.semester };
    if (Number(target.periodId) !== rep.periodId || target.semester !== rep.semester) {
      await assertSlot(target.periodId, target.semester, transaction, rep.id);
    }
    const previousPhoto = rep.photoUrl;
    await repository.update(rep, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousPhoto], [rep.photoUrl], transaction);
    const accountCreated = payload.email || payload.studentCode ? await syncAccount(rep, actor, transaction) : false;
    await audit.log({ actor, action: 'ceis_members.update_representative', entity: 'semester_representatives', entityId: rep.id, transaction });
    return privateDto(rep, { accountCreated });
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const rep = await getOrFail(id, actor.companyId, { transaction });
    await repository.destroy(rep, { transaction });
    await media.releaseImages([rep.photoUrl], [], transaction);
    await audit.log({ actor, action: 'ceis_members.delete_representative', entity: 'semester_representatives', entityId: rep.id, transaction });
  });

module.exports = { list, create, update, remove };
