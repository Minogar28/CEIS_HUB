const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const media = require('../MediaFile');
const repository = require('../../Repositories/BoardPeriod');
const memberRepository = require('../../Repositories/BoardMember');
const representativeRepository = require('../../Repositories/SemesterRepresentative');
const { toBoardPeriodDto, toBoardMemberDto, toRepresentativeDto } = require('../../Mappers/boardMember');

const toAttributes = ({ groupPhoto, ...rest }) => ({ ...rest, ...(groupPhoto !== undefined ? { groupPhotoUrl: groupPhoto } : {}) });

const getOrFail = async (id, companyId, options) => {
  const period = await repository.findById(id, companyId, options);
  if (!period) throw AppError.notFound('El periodo no existe.');
  return period;
};

const assertUniqueName = async (name, companyId, exceptId, transaction) => {
  const existing = await repository.findByName(name, companyId, { transaction });
  if (existing && String(existing.id) !== String(exceptId)) {
    throw AppError.conflict('Ya existe un periodo con ese nombre.', 'PERIOD_EXISTS', { name: 'Ya existe un periodo con ese nombre' });
  }
};

const list = async (actor) => (await repository.findAll(actor.companyId)).map(toBoardPeriodDto);

/**
 * Público ("Sobre el CEIS"): periodo vigente con sus integrantes y
 * representantes ACTIVOS. Sin periodo vigente devuelve listas vacías.
 */
const current = async (actor) => {
  const companyId = actor ? actor.companyId : config.companyId;
  const period = await repository.findCurrent(companyId);
  if (!period) return { period: null, members: [], representatives: [] };
  const [members, representatives] = await Promise.all([
    memberRepository.findByPeriod(period.id, companyId, { onlyActive: true }),
    representativeRepository.findByPeriod(period.id, companyId, { onlyActive: true }),
  ]);
  return {
    period: toBoardPeriodDto(period),
    members: members.map(toBoardMemberDto),
    representatives: representatives.map(toRepresentativeDto),
  };
};

/** Resuelve el periodo de una operación: el indicado o, si no, el vigente. */
const resolvePeriodId = async (periodId, companyId, transaction) => {
  if (periodId) return (await getOrFail(periodId, companyId, { transaction })).id;
  const period = await repository.findCurrent(companyId, { transaction });
  if (!period) throw AppError.validation({ periodId: 'Crea primero un periodo vigente o elige uno' });
  return period.id;
};

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    await assertUniqueName(payload.name, actor.companyId, null, transaction);
    if (payload.isCurrent) await repository.clearCurrent(actor.companyId, null, { transaction });
    const period = await repository.create({ ...toAttributes(payload), companyId: actor.companyId, createdBy: actor.id }, { transaction });
    await audit.log({ actor, action: 'ceis_members.create_period', entity: 'board_periods', entityId: period.id, transaction });
    return toBoardPeriodDto(period);
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const period = await getOrFail(id, actor.companyId, { transaction });
    if (payload.name) await assertUniqueName(payload.name, actor.companyId, period.id, transaction);
    const next = { startDate: period.startDate, endDate: period.endDate, ...payload };
    if (next.endDate && next.endDate < next.startDate) {
      throw AppError.validation({ endDate: 'La fecha de fin debe ser posterior al inicio' });
    }
    if (payload.isCurrent) await repository.clearCurrent(actor.companyId, period.id, { transaction });
    const previousPhoto = period.groupPhotoUrl;
    await repository.update(period, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousPhoto], [period.groupPhotoUrl], transaction);
    await audit.log({ actor, action: 'ceis_members.update_period', entity: 'board_periods', entityId: period.id, transaction });
    return toBoardPeriodDto(period);
  });

/** Borra el periodo con sus integrantes y representantes (y libera sus fotos). */
const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const period = await getOrFail(id, actor.companyId, { transaction });
    const photos = [
      period.groupPhotoUrl,
      ...(await memberRepository.avatarsOfPeriod(period.id, { transaction })),
      ...(await representativeRepository.photosOfPeriod(period.id, { transaction })),
    ];
    await repository.destroy(period, { transaction });
    await media.releaseImages(photos, [], transaction);
    await audit.log({
      actor,
      action: 'ceis_members.delete_period',
      entity: 'board_periods',
      entityId: period.id,
      metadata: { name: period.name },
      transaction,
    });
  });

module.exports = { list, current, create, update, remove, resolvePeriodId, getOrFail };
