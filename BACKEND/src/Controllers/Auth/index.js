const service = require('../../Services/Auth');
const sessions = require('../../Services/Session');
const { setSessionCookies, clearSessionCookies, readRefreshToken } = require('../../Shared/sessionCookies');

/* Controllers delgados: leen la entrada ya validada, llaman al service y responden. */

/** Los tokens van en cookies HttpOnly y nunca en el cuerpo: JavaScript no debe poder leerlos. */
const sendSession = (res, status, { user, credentials }) => {
  setSessionCookies(res, credentials);
  res.status(status).json({ user });
};

const login = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Iniciar sesión (correo o usuario + contraseña). Deja la sesión en cookies HttpOnly'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { email: 'admin@unicartagena.edu.co', password: 'Clave1234' } } } } */
  // #swagger.responses[401] = { description: 'Credenciales inválidas' }
  sendSession(res, 200, await service.login(req.valid.body));
};

const register = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Registro de estudiante (rol estudiante por defecto). No abre sesión: envía un enlace para confirmar el correo'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { firstName: 'Ana', lastName: 'Rodríguez', email: 'arodriguez@unicartagena.edu.co', studentCode: '0222010145', semester: 2, password: 'Secreta123' } } } } */
  // #swagger.responses[409] = { description: 'EMAIL_TAKEN' }
  res.status(201).json(await service.register(req.valid.body));
};

const verifyEmail = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Confirmar el correo del registro con el token del enlace y la contraseña. Abre la sesión'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { token: '...', password: 'Secreta123' } } } } */
  // #swagger.responses[400] = { description: 'INVALID_TOKEN' }
  // #swagger.responses[422] = { description: 'La contraseña no es correcta' }
  sendSession(res, 200, await service.verifyEmail(req.valid.body));
};

const refresh = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Renovar la sesión con la cookie de refresco (rota en cada uso)'
  // #swagger.responses[401] = { description: 'La sesión venció o fue revocada' }
  try {
    setSessionCookies(res, await sessions.refresh(readRefreshToken(req)));
  } catch (error) {
    // Sin cookies muertas el navegador vuelve a ser un visitante normal
    if (error.status === 401) clearSessionCookies(res);
    throw error;
  }
  res.status(204).end();
};

const logout = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Cerrar la sesión de este navegador'
  await sessions.close(readRefreshToken(req));
  clearSessionCookies(res);
  res.status(204).end();
};

const me = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Usuario autenticado con permisos vigentes'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.me(req.user));
};

const forgotPassword = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Solicitar enlace de restablecimiento (siempre 200)'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { email: 'usuario@unicartagena.edu.co' } } } } */
  res.json(await service.forgotPassword(req.valid.body));
};

const resetPassword = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Restablecer contraseña con el token del correo'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { token: '...', password: 'NuevaClave123' } } } } */
  // #swagger.responses[400] = { description: 'INVALID_TOKEN' }
  res.json(await service.resetPassword(req.valid.body));
};

const changePassword = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Cambiar mi contraseña. Cierra mis otras sesiones'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { currentPassword: 'Clave1234', password: 'NuevaClave123' } } } } */
  // #swagger.responses[422] = { description: 'La contraseña actual no es correcta' }
  setSessionCookies(res, await service.changePassword(req.valid.body, req.user));
  res.status(204).end();
};

module.exports = { login, register, verifyEmail, refresh, logout, me, forgotPassword, resetPassword, changePassword };
