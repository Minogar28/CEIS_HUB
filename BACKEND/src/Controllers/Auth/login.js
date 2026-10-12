const bcrypt = require('bcryptjs');
const repository = require('../../Repositories/Auth');
const { buildAuthResponse } = require('./payload');

const login = async (req, res, next) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Iniciar sesión y obtener JWT con roles y permisos'
  /* #swagger.requestBody = {
    required: true,
    content: {
      'application/json': {
        example: { email: 'admin@ceis.com', password: 'Admin123*' },
      },
    },
  } */
  /* #swagger.responses[200] = {
    description: 'Login exitoso',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/AuthResponse' },
      },
    },
  } */
  // #swagger.responses[400] = { description: 'Faltan credenciales' }
  // #swagger.responses[401] = { description: 'Credenciales inválidas o usuario inactivo' }
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'El correo y la contraseña son obligatorios' });
    }

    const usuario = await repository.findByIdentifier(email);

    if (!usuario || !usuario.activo) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValido) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    await repository.marcarUltimoAcceso(usuario.id);

    return res.json(buildAuthResponse(usuario));
  } catch (error) {
    next(error);
  }
};

module.exports = login;
