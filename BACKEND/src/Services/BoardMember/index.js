const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const media = require('../MediaFile');
const repository = require('../../Repositories/BoardMember');
const { toBoardMemberDto } = require('../../Mappers/boardMember');

/** Payload de la API → atributos del modelo (`avatar` en API = avatarUrl en modelo). */
const toAttributes = ({ avatar, ...rest }) => ({ ...rest, ...(avatar !== undefined ? { avatarUrl: avatar } : {}) });

const getOrFail = async (id, companyId, options) => {
  const member = await repository.findById(id, companyId, options);
  if (!member) throw AppError.notFound('El integrante no existe.');
  return member;
};

/** Público: la página "Sobre el CEIS" lo consume sin sesión. */
const list = async (actor) => (await repository.findAll(actor ? actor.companyId : config.companyId)).map(toBoardMemberDto);

const get = async (id, actor) => toBoardMemberDto(await getOrFail(id, actor.companyId));

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const member = await repository.create(
      { ...toAttributes(payload), companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({ actor, action: 'ceis_members.create', entity: 'board_members', entityId: member.id, transaction });
    return toBoardMemberDto(member);
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const member = await getOrFail(id, actor.companyId, { transaction });
    const previousAvatar = member.avatarUrl;
    await repository.update(member, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousAvatar], [member.avatarUrl], transaction);
    await audit.log({ actor, action: 'ceis_members.update', entity: 'board_members', entityId: member.id, transaction });
    return toBoardMemberDto(member);
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const member = await getOrFail(id, actor.companyId, { transaction });
    await repository.destroy(member, { transaction });
    await media.releaseImages([member.avatarUrl], [], transaction);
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
