const { Op } = require('sequelize');
const { PasswordReset } = require('../../Models');

const create = (data, options) => PasswordReset.create(data, options);

const findValidByHash = (tokenHash, options = {}) =>
  PasswordReset.findOne({
    where: { tokenHash, usedAt: null, expiresAt: { [Op.gt]: new Date() } },
    ...options,
  });

/** Invalida todos los tokens pendientes del usuario (al emitir uno nuevo o al usarlo). */
const invalidateForUser = (userId, options = {}) =>
  PasswordReset.update({ usedAt: new Date() }, { where: { userId, usedAt: null }, ...options });

module.exports = { create, findValidByHash, invalidateForUser };
