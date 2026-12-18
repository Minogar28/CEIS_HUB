const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../../Config');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const logger = require('../../Shared/logger');
const { seal, open } = require('../../Shared/secretBox');
const { GoogleIntegration } = require('../../Models');
const google = require('../../Integrations/google');

const STATE_PURPOSE = 'google-oauth';

const load = (companyId) => GoogleIntegration.findByPk(companyId);
const loadOrNew = async (companyId) => (await load(companyId)) || GoogleIntegration.build({ companyId, folders: [] });

/** El .env manda; si no trae cliente, se usa el guardado desde el panel. */
const credentialsOf = (row) => {
  if (config.google.clientId && config.google.clientSecret) {
    return { clientId: config.google.clientId, clientSecret: config.google.clientSecret, redirectUri: config.google.redirectUri, source: 'env' };
  }
  if (row && row.clientId && row.clientSecretSealed) {
    return { clientId: row.clientId, clientSecret: open(row.clientSecretSealed), redirectUri: config.google.redirectUri, source: 'panel' };
  }
  return null;
};

/** Credenciales + token listos para llamar a Google, o 409 con lo que falta. */
const sessionOf = async (companyId) => {
  const row = await load(companyId);
  const credentials = credentialsOf(row);
  if (!credentials) throw AppError.conflict('Configura primero el cliente OAuth de Google.', 'GOOGLE_NOT_CONFIGURED');
  if (!row || !row.refreshTokenSealed) throw AppError.conflict('Conecta una cuenta de Google en Configuración.', 'GOOGLE_NOT_CONNECTED');
  return { row, session: { credentials, refreshToken: open(row.refreshTokenSealed) } };
};

/** Traduce los errores de Google a mensajes útiles sin filtrar detalles internos. */
const fromGoogle = (error, fallback) => {
  if (error instanceof AppError) return error;
  const status = error.code || error.status || (error.response && error.response.status);
  logger.error(`Google: ${error.message}`);
  if (status === 400 && /invalid_grant/.test(String(error.message))) {
    return AppError.conflict('Google revocó el acceso. Vuelve a conectar la cuenta.', 'GOOGLE_TOKEN_REVOKED');
  }
  if (status === 401 || status === 403) return AppError.conflict('La cuenta de Google no tiene permiso para esta acción.', 'GOOGLE_FORBIDDEN');
  if (status === 404) return AppError.notFound('Google no encontró la carpeta o el archivo.');
  return new AppError(502, fallback, 'GOOGLE_ERROR');
};
const call = async (fn, fallback = 'Google no respondió. Inténtalo de nuevo.') => {
  try {
    return await fn();
  } catch (error) {
    throw fromGoogle(error, fallback);
  }
};

const toStatus = (row) => {
  const credentials = (() => {
    try {
      return credentialsOf(row);
    } catch {
      return null;
    }
  })();
  return {
    configured: Boolean(credentials),
    credentialsSource: credentials ? credentials.source : null,
    clientId: row && row.clientId ? row.clientId : config.google.clientId || null,
    hasClientSecret: Boolean((row && row.clientSecretSealed) || config.google.clientSecret),
    redirectUri: config.google.redirectUri,
    encryptionReady: Boolean(config.google.encryptionKey),
    connected: Boolean(row && row.refreshTokenSealed),
    accountEmail: row ? row.accountEmail : null,
    connectedAt: row ? row.connectedAt : null,
    rootFolderId: row ? row.rootFolderId : null,
    documentsFolderId: row ? row.documentsFolderId : null,
    formsFolderId: row ? row.formsFolderId : null,
    folders: row ? row.folders : [],
    syncedAt: row ? row.syncedAt : null,
    syncError: row ? row.syncError : null,
  };
};

const status = async (actor) => toStatus(await load(actor.companyId));

const update = async (payload, actor) => {
  const row = await loadOrNew(actor.companyId);
  const attrs = { updatedBy: actor.id };
  if (payload.clientId !== undefined) attrs.clientId = payload.clientId || null;
  if (payload.clientSecret) attrs.clientSecretSealed = seal(payload.clientSecret);
  for (const key of ['rootFolderId', 'documentsFolderId', 'formsFolderId']) {
    if (payload[key] !== undefined) attrs[key] = payload[key] || null;
  }
  // Las carpetas elegidas deben existir en la cuenta conectada
  if (row.refreshTokenSealed) {
    const { session } = await sessionOf(actor.companyId);
    for (const key of ['rootFolderId', 'documentsFolderId', 'formsFolderId']) {
      if (attrs[key]) {
        const folder = await call(() => google.getFolder(session, attrs[key]), 'No se pudo comprobar la carpeta.');
        if (!folder) throw AppError.validation({ [key]: 'Ese id no es una carpeta de Google Drive.' });
      }
    }
  }
  row.set(attrs);
  await row.save();
  await audit.log({ actor, action: 'integrations.google.update', entity: 'integrations', entityId: 'google',
    metadata: { fields: Object.keys(payload).filter((k) => k !== 'clientSecret').concat(payload.clientSecret ? ['clientSecret'] : []) } });
  return toStatus(row);
};

/** URL de consentimiento. El state va firmado y atado a una cookie del navegador (CSRF). */
const connect = async (actor) => {
  const row = await load(actor.companyId);
  const credentials = credentialsOf(row);
  if (!credentials) throw AppError.conflict('Configura primero el cliente OAuth de Google.', 'GOOGLE_NOT_CONFIGURED');
  if (!config.google.encryptionKey) {
    throw AppError.conflict('Falta INTEGRATIONS_ENCRYPTION_KEY en el .env del servidor.', 'ENCRYPTION_KEY_MISSING');
  }
  const nonce = crypto.randomBytes(16).toString('base64url');
  const state = jwt.sign({ sub: actor.id, companyId: actor.companyId, nonce, purpose: STATE_PURPOSE }, config.auth.jwtSecret, { expiresIn: '10m' });
  return { url: google.authUrl(credentials, state), nonce };
};

/** Termina el OAuth. Devuelve el código de resultado que verá la página de configuración. */
const callback = async ({ code, state, error }, nonceCookie) => {
  let claims;
  try {
    claims = jwt.verify(state || '', config.auth.jwtSecret);
  } catch {
    return 'estado-invalido';
  }
  if (claims.purpose !== STATE_PURPOSE || !nonceCookie || claims.nonce !== nonceCookie) return 'estado-invalido';
  if (error || !code) return 'cancelado';

  const row = await loadOrNew(claims.companyId);
  const credentials = credentialsOf(row);
  if (!credentials) return 'sin-configurar';
  try {
    const tokens = await google.exchangeCode(credentials, code);
    if (!tokens.refreshToken) return 'sin-token';
    row.set({
      refreshTokenSealed: seal(tokens.refreshToken),
      accountEmail: tokens.email,
      scopes: tokens.scope,
      connectedAt: new Date(),
      updatedBy: claims.sub,
      syncError: null,
    });
    await row.save();
    await audit.log({ actor: { id: claims.sub, companyId: claims.companyId }, action: 'integrations.google.connect',
      entity: 'integrations', entityId: 'google', metadata: { account: tokens.email } });
    return 'conectado';
  } catch (err) {
    logger.error(`OAuth de Google: ${err.message}`);
    return 'error';
  }
};

/** Relee las carpetas de la cuenta y guarda el árbol para los selectores del panel. */
const sync = async (actor) => {
  const { row, session } = await sessionOf(actor.companyId);
  try {
    const folders = await google.listFolders(session, row.rootFolderId);
    row.set({ folders, syncedAt: new Date(), syncError: null });
    await row.save();
  } catch (error) {
    const appError = fromGoogle(error, 'No se pudieron leer las carpetas de Google Drive.');
    row.set({ syncError: appError.message.slice(0, 500) });
    await row.save();
    throw appError;
  }
  await audit.log({ actor, action: 'integrations.google.sync', entity: 'integrations', entityId: 'google', metadata: { folders: row.folders.length } });
  return toStatus(row);
};

const disconnect = async (actor) => {
  const row = await load(actor.companyId);
  if (!row || !row.refreshTokenSealed) return toStatus(row);
  const credentials = credentialsOf(row);
  try {
    if (credentials) await google.revoke(credentials, open(row.refreshTokenSealed));
  } catch (error) {
    // Si Google ya lo había revocado, igual se olvida aquí
    logger.warn(`No se pudo revocar el token de Google: ${error.message}`);
  }
  row.set({ refreshTokenSealed: null, accountEmail: null, scopes: null, connectedAt: null, folders: [], syncedAt: null, updatedBy: actor.id });
  await row.save();
  await audit.log({ actor, action: 'integrations.google.disconnect', entity: 'integrations', entityId: 'google' });
  return toStatus(row);
};

/** Solo carpetas sincronizadas: así nadie escribe en una carpeta que no eligió el administrador. */
const assertKnownFolder = (row, folderId) => {
  const allowed = new Set([row.rootFolderId, row.documentsFolderId, row.formsFolderId, ...row.folders.map((f) => f.id)].filter(Boolean));
  if (!allowed.has(folderId)) throw AppError.validation({ folderId: 'Elige una de las carpetas sincronizadas.' });
};

const folders = async (actor) => {
  const row = await load(actor.companyId);
  const connected = Boolean(row && row.refreshTokenSealed);
  return {
    connected,
    defaultFolderId: connected ? row.documentsFolderId || row.rootFolderId || null : null,
    folders: connected ? row.folders : [],
  };
};

const files = async (folderId, actor) => {
  const { row, session } = await sessionOf(actor.companyId);
  assertKnownFolder(row, folderId);
  return call(() => google.listFiles(session, folderId), 'No se pudieron listar los archivos.');
};

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Texto plano a HTML con párrafos: Google lo convierte en un Documento con formato básico. */
const toHtml = (title, content) =>
  `<html><body><h1>${escapeHtml(title)}</h1>${content
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('')}</body></html>`;

const createDocument = async ({ title, kind, folderId, content }, actor) => {
  const { row, session } = await sessionOf(actor.companyId);
  const target = folderId || row.documentsFolderId || row.rootFolderId;
  if (target) assertKnownFolder(row, target);
  const file = await call(
    () => google.createFile(session, { name: title, kind, folderId: target, html: content ? toHtml(title, content) : null }),
    'Google no pudo crear el documento.'
  );
  await audit.log({ actor, action: 'integrations.google.create_file', entity: 'integrations', entityId: file.id, metadata: { title, kind } });
  return file;
};

module.exports = { status, update, connect, callback, sync, disconnect, folders, files, createDocument, sessionOf, call };
