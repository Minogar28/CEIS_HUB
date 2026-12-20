const { Op } = require('sequelize');
const { PasswordReset } = require('../../Models');

/** Un enlace de verificación de correo no sirve para cambiar la clave, ni al revés. */
const PURPOSES = Object.freeze({ PASSWORD: 'clave', EMAIL: 'correo' });

const create = (data, options) => PasswordReset.create(data, options);

const findValidByHash = (tokenHash, { purpose = PURPOSES.PASSWORD, ...options } = {}) =>
  PasswordReset.findOne({
    where: { tokenHash, purpose, usedAt: null, expiresAt: { [Op.gt]: new Date() } },
    ...options,
  });

/** Invalida los tokens pendientes del usuario con ese propósito (al emitir uno nuevo o al usarlo). */
const invalidateForUser = (userId, { purpose = PURPOSES.PASSWORD, ...options } = {}) =>
  PasswordReset.update({ usedAt: new Date() }, { where: { userId, purpose, usedAt: null }, ...options });

module.exports = { PURPOSES, create, findValidByHash, invalidateForUser };
