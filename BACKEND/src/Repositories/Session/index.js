const { Op } = require('sequelize');
const { Session } = require('../../Models');

const create = (data, options) => Session.create(data, options);

/** Bloquea la fila: dos renovaciones simultáneas no pueden rotar el mismo token. */
const lockByHash = (tokenHash, transaction) =>
  Session.findOne({
    where: {
      [Op.or]: [{ tokenHash }, { previousTokenHash: tokenHash }],
      revokedAt: null,
      expiresAt: { [Op.gt]: new Date() },
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

const update = (session, data, options) => session.update(data, options);

const revokeByHash = (tokenHash) =>
  Session.update({ revokedAt: new Date() }, { where: { [Op.or]: [{ tokenHash }, { previousTokenHash: tokenHash }], revokedAt: null } });

const revokeForUser = (userId, options = {}) =>
  Session.update({ revokedAt: new Date() }, { where: { userId, revokedAt: null }, ...options });

/** Limpieza al iniciar sesión: las vencidas o revocadas ya no sirven para nada. */
const purgeForUser = (userId) =>
  Session.destroy({ where: { userId, [Op.or]: [{ expiresAt: { [Op.lt]: new Date() } }, { revokedAt: { [Op.ne]: null } }] } });

module.exports = { create, lockByHash, update, revokeByHash, revokeForUser, purgeForUser };
