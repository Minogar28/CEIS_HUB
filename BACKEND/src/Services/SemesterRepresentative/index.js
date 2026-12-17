const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');
const media = require('../MediaFile');
const periods = require('../BoardPeriod');
const periodRepository = require('../../Repositories/BoardPeriod');
const repository = require('../../Repositories/SemesterRepresentative');
const { toRepresentativeDto } = require('../../Mappers/boardMember');

const toAttributes = ({ photo, ...rest }) => ({ ...rest, ...(photo !== undefined ? { photoUrl: photo } : {}) });

const getOrFail = async (id, companyId, options) => {
  const rep = await repository.findById(id, companyId, options);
  if (!rep) throw AppError.notFound('El representante no existe.');
  return rep;
};

/** Misma regla de visibilidad que los integrantes de la mesa. */
const list = async ({ periodId, includeInactive } = {}, actor) => {
  const companyId = actor ? actor.companyId : config.companyId;
  const canManage = hasPermission(actor, P.CEIS_MEMBERS_READ);
  const period = canManage && periodId ? await periods.getOrFail(periodId, companyId) : await periodRepository.findCurrent(companyId);
  if (!period) return [];
  return (await repository.findByPeriod(period.id, companyId, { onlyActive: !(canManage && includeInactive) })).map(toRepresentativeDto);
};

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const periodId = await periods.resolvePeriodId(payload.periodId, actor.companyId, transaction);
    const rep = await repository.create({ ...toAttributes(payload), periodId, companyId: actor.companyId, createdBy: actor.id }, { transaction });
    await audit.log({ actor, action: 'ceis_members.create_representative', entity: 'semester_representatives', entityId: rep.id, transaction });
    return toRepresentativeDto(rep);
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const rep = await getOrFail(id, actor.companyId, { transaction });
    if (payload.periodId) await periods.getOrFail(payload.periodId, actor.companyId, { transaction });
    const previousPhoto = rep.photoUrl;
    await repository.update(rep, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousPhoto], [rep.photoUrl], transaction);
    await audit.log({ actor, action: 'ceis_members.update_representative', entity: 'semester_representatives', entityId: rep.id, transaction });
    return toRepresentativeDto(rep);
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const rep = await getOrFail(id, actor.companyId, { transaction });
    await repository.destroy(rep, { transaction });
    await media.releaseImages([rep.photoUrl], [], transaction);
    await audit.log({ actor, action: 'ceis_members.delete_representative', entity: 'semester_representatives', entityId: rep.id, transaction });
  });

module.exports = { list, create, update, remove };
