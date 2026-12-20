const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const media = require('../MediaFile');
const periods = require('../BoardPeriod');
const { listVisible } = require('../BoardPeriod/visibility');
const repository = require('../../Repositories/BoardMember');
const accounts = require('../MemberAccount');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');
const { toBoardMemberDto } = require('../../Mappers/boardMember');

/** Payload de la API → atributos del modelo (`avatar` en API = avatarUrl en modelo). */
const toAttributes = ({ avatar, ...rest }) => ({ ...rest, ...(avatar !== undefined ? { avatarUrl: avatar } : {}) });

const getOrFail = async (id, companyId, options) => {
  const member = await repository.findById(id, companyId, options);
  if (!member) throw AppError.notFound('El integrante no existe.');
  return member;
};

const privateDto = (m, extra = {}) => ({ ...toBoardMemberDto(m, { withAccount: true }), ...extra });

const list = async (query, actor) => {
  const withAccount = hasPermission(actor, P.CEIS_MEMBERS_READ);
  return (await listVisible(repository, query, actor)).map((m) => toBoardMemberDto(m, { withAccount }));
};

const get = async (id, actor) => privateDto(await getOrFail(id, actor.companyId));

/**
 * Crea o vincula la cuenta del integrante y la guarda en el registro.
 * Devuelve lo que se informa al cliente: { accountCreated, accountSkipped? }.
 */
const syncAccount = async (member, actor, transaction) => {
  const { userId, created, skipped } = await accounts.linkAccount(member, actor, transaction);
  if (userId !== member.userId) await repository.update(member, { userId }, { transaction });
  return { accountCreated: created, ...(skipped ? { accountSkipped: skipped } : {}) };
};

/** Quién ocupaba el cargo antes del cambio: si ya no ocupa ninguno, pierde el rol Miembro CEIS. */
const holderOf = (member) => ({ userId: member.userId, email: member.email });

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const periodId = await periods.resolvePeriodId(payload.periodId, actor.companyId, transaction);
    const member = await repository.create(
      { ...toAttributes(payload), periodId, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    const account = await syncAccount(member, actor, transaction);
    await audit.log({ actor, action: 'ceis_members.create', entity: 'board_members', entityId: member.id, transaction });
    return privateDto(member, account);
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const member = await getOrFail(id, actor.companyId, { transaction });
    if (payload.periodId) await periods.getOrFail(payload.periodId, actor.companyId, { transaction });
    const previousAvatar = member.avatarUrl;
    const previousHolder = holderOf(member);
    await repository.update(member, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousAvatar], [member.avatarUrl], transaction);
    const account = payload.email || payload.studentCode ? await syncAccount(member, actor, transaction) : { accountCreated: false };
    // Desactivado, movido de periodo o con otro correo: quien lo ocupaba puede haber quedado sin cargo
    await accounts.releaseMemberRole([previousHolder], actor, transaction);
    await audit.log({ actor, action: 'ceis_members.update', entity: 'board_members', entityId: member.id, transaction });
    return privateDto(member, account);
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const member = await getOrFail(id, actor.companyId, { transaction });
    await repository.destroy(member, { transaction });
    await media.releaseImages([member.avatarUrl], [], transaction);
    await accounts.releaseMemberRole([holderOf(member)], actor, transaction);
    await audit.log({
      actor,
      action: 'ceis_members.delete',
      entity: 'board_members',
      entityId: member.id,
      metadata: { name: member.name },
      transaction,
    });
  });

module.exports = { list, get, create, update, remove };
