const service = require('../../Services/Auth');

/* Controllers delgados: leen la entrada ya validada, llaman al service y responden. */

const login = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Iniciar sesión (correo o usuario + contraseña)'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { email: 'admin@unicartagena.edu.co', password: 'Clave1234' } } } } */
  // #swagger.responses[401] = { description: 'Credenciales inválidas' }
  res.json(await service.login(req.valid.body));
};

const register = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Registro de estudiante (rol estudiante por defecto)'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { firstName: 'Ana', lastName: 'Rodríguez', email: 'arodriguez@unicartagena.edu.co', studentCode: '0222010145', semester: 2, password: 'Secreta123' } } } } */
  // #swagger.responses[409] = { description: 'EMAIL_TAKEN' }
  res.status(201).json(await service.register(req.valid.body));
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

module.exports = { login, register, me, forgotPassword, resetPassword };
