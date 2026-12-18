const config = require('../../Config');
const service = require('../../Services/GoogleIntegration');

const NONCE_COOKIE = 'ceis_google_oauth';
const NONCE_PATH = '/api/integrations/google';
// Lax: la cookie debe viajar en la redirección que vuelve desde accounts.google.com
const nonceOptions = () => ({ httpOnly: true, secure: config.auth.cookieSecure, sameSite: 'lax', path: NONCE_PATH });

const readCookie = (req, name) => {
  for (const part of (req.headers.cookie || '').split(';')) {
    const at = part.indexOf('=');
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return null;
};

const status = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Estado de la cuenta de Google conectada (nunca devuelve secretos)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.status(req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Guardar cliente OAuth y carpetas de Drive'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.body, req.user));
};

const connect = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'URL de Google para autorizar la cuenta'
  // #swagger.security = [{ bearerAuth: [] }]
  const { url, nonce } = await service.connect(req.user);
  res.cookie(NONCE_COOKIE, nonce, { ...nonceOptions(), maxAge: 10 * 60 * 1000 });
  res.json({ url });
};

const callback = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Redirección de Google al terminar el consentimiento (la llama el navegador)'
  const result = await service.callback(req.valid.query, readCookie(req, NONCE_COOKIE));
  res.clearCookie(NONCE_COOKIE, nonceOptions());
  res.redirect(303, `${config.mail.appUrl}/admin/configuracion?google=${result}#google`);
};

const sync = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Releer las carpetas de la cuenta de Google'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.sync(req.user));
};

const disconnect = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Revocar el acceso y olvidar el token'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.disconnect(req.user));
};

const folders = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Carpetas sincronizadas donde se pueden crear documentos'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.folders(req.user));
};

const files = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Archivos de una carpeta sincronizada'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.files(req.valid.query.folderId, req.user));
};

const createDocument = async (req, res) => {
  // #swagger.tags = ['Integraciones']
  // #swagger.summary = 'Crear un Documento, Hoja o Presentación de Google en una carpeta sincronizada'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createDocument(req.valid.body, req.user));
};

module.exports = { status, update, connect, callback, sync, disconnect, folders, files, createDocument };
