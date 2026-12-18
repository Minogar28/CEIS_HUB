const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const media = require('../MediaFile');
const auth = require('../Auth');
const userRepository = require('../../Repositories/User');

/** Cada usuario solo opera sobre SU cuenta: el id sale de la sesión, nunca de la petición. */
const change = (actor, changes, action) =>
  sequelize.transaction(async (transaction) => {
    const user = await userRepository.findById(actor.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!user) throw AppError.unauthorized();
    const previousAvatar = user.avatarUrl;
    await userRepository.update(user, { ...changes, updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousAvatar], [user.avatarUrl], transaction);
    await audit.log({ actor, action, entity: 'users', entityId: user.id, metadata: { fields: Object.keys(changes) }, transaction });
  });

/** Datos que la persona puede corregir sola. Correo, código y roles los cambia un administrador. */
const update = async (payload, actor) => {
  await change(actor, payload, 'auth.update_profile');
  return auth.me(actor);
};

/**
 * Sube y asigna la foto en un paso. La URL nunca llega desde el cliente: si se aceptara,
 * alguien podría apuntar a la foto de otro registro y borrarla al cambiar la suya.
 */
const setAvatar = async (file, actor) => {
  const image = await media.uploadImage(file, actor);
  try {
    await change(actor, { avatarUrl: image.url }, 'auth.update_avatar');
  } catch (error) {
    await sequelize.transaction((transaction) => media.releaseImages([image.url], [], transaction)).catch(() => {});
    throw error;
  }
  return auth.me(actor);
};

const removeAvatar = async (actor) => {
  await change(actor, { avatarUrl: null }, 'auth.update_avatar');
  return auth.me(actor);
};

module.exports = { update, setAvatar, removeAvatar };
