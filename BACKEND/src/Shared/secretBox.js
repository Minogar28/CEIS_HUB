const crypto = require('crypto');
const config = require('../Config');
const AppError = require('./errors/AppError');

/**
 * Cifrado simétrico (AES-256-GCM) para secretos guardados en la BD: el token de Google
 * y el secreto del cliente OAuth. Sin la clave del .env, una copia de la BD no los revela.
 */
const key = () => {
  const raw = config.google.encryptionKey;
  const buf = /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, 'hex') : Buffer.from(raw, 'base64');
  if (buf.length !== 32) {
    throw AppError.conflict('Falta INTEGRATIONS_ENCRYPTION_KEY en el .env del servidor (32 bytes).', 'ENCRYPTION_KEY_MISSING');
  }
  return buf;
};

const seal = (plain) => {
  if (plain === null || plain === undefined || plain === '') return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), data.toString('base64')].join(':');
};

const open = (sealed) => {
  if (!sealed) return null;
  const [version, iv, tag, data] = sealed.split(':');
  if (version !== 'v1') throw new Error('Formato de secreto desconocido');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8');
};

module.exports = { seal, open };
