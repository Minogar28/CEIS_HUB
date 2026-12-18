const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const logger = require('../../Shared/logger');
const repository = require('../../Repositories/Session');
const userRepository = require('../../Repositories/User');

/**
 * Dos pestañas pueden renovar a la vez con el mismo token: dentro de este margen
 * el token recién rotado se acepta; después, reutilizarlo indica robo.
 */
const ROTATION_GRACE_MS = 30 * 1000;

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');
const newToken = () => crypto.randomBytes(48).toString('base64url');
const newExpiry = () => new Date(Date.now() + config.auth.sessionSeconds * 1000);

const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, companyId: user.companyId }, config.auth.jwtSecret, { expiresIn: config.auth.accessTokenSeconds });

/** Abre una sesión: token de acceso corto (JWT) + refresh token opaco y rotatorio. */
const open = async (user) => {
  const refreshToken = newToken();
  await repository.purgeForUser(user.id);
  await repository.create({ userId: user.id, tokenHash: hash(refreshToken), expiresAt: newExpiry() });
  return { accessToken: signAccessToken(user), refreshToken };
};

/**
 * Cambia un refresh token por credenciales nuevas. Devuelve null si la sesión ya no
 * sirve (y la revoca); lanzar aquí desharía esa revocación con la transacción.
 */
const rotate = (tokenHash) =>
  sequelize.transaction(async (transaction) => {
    const session = await repository.lockByHash(tokenHash, transaction);
    if (!session) return null;

    const revoke = async () => {
      await repository.update(session, { revokedAt: new Date() }, { transaction });
      return null;
    };
    const user = await userRepository.findById(session.userId, { transaction });
    if (!user || !user.isActive) return revoke();

    if (session.tokenHash !== tokenHash) {
      if (Date.now() - new Date(session.rotatedAt).getTime() > ROTATION_GRACE_MS) {
        logger.warn('Refresh token reutilizado: sesión revocada', { userId: session.userId });
        return revoke();
      }
      // La otra pestaña ya recibió el refresh token nuevo en la cookie compartida
      return { accessToken: signAccessToken(user), refreshToken: null };
    }

    const next = newToken();
    await repository.update(
      session,
      { tokenHash: hash(next), previousTokenHash: tokenHash, rotatedAt: new Date(), expiresAt: newExpiry() },
      { transaction }
    );
    return { accessToken: signAccessToken(user), refreshToken: next };
  });

const refresh = async (refreshToken) => {
  const credentials = refreshToken ? await rotate(hash(refreshToken)) : null;
  if (!credentials) throw AppError.unauthorized();
  return credentials;
};

const close = async (refreshToken) => {
  if (refreshToken) await repository.revokeByHash(hash(refreshToken));
};

/** Cierra todas las sesiones de la cuenta (p. ej. al cambiar la contraseña). */
const closeAll = (userId, options) => repository.revokeForUser(userId, options);

module.exports = { open, refresh, close, closeAll, ROTATION_GRACE_MS };
