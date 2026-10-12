const bcrypt = require('bcryptjs');
const repository = require('../../Repositories/Auth');
const { buildAuthResponse } = require('./payload');

const BCRYPT_ROUNDS = 10;

const register = async (req, res, next) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Registrar un usuario nuevo y devolver su JWT'
  /* #swagger.requestBody = {
    required: true,
    content: {
      'application/json': {
        example: {
          email: 'jperez@mail.com',
          password: 'Clave123*',
          nombre_usuario: 'jperez',
          nombres: 'Juan',
          apellidos: 'Pérez',
          tipo_identificacion: 'CC',
          numero_identificacion: '123456',
          fecha_nacimiento: '2000-01-15',
          telefono: '3001234567',
          id_empresa: 1,
          rol_id: 1,
        },
      },
    },
  } */
  /* #swagger.responses[201] = {
    description: 'Registro exitoso',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/AuthResponse' },
      },
    },
  } */
  // #swagger.responses[400] = { description: 'Datos inválidos' }
  // #swagger.responses[404] = { description: 'Rol no encontrado o inactivo' }
  // #swagger.responses[409] = { description: 'El correo o nombre de usuario ya existe' }
  try {
    const {
      email,
      password,
      nombres,
      apellidos,
      nombre_usuario,
      tipo_identificacion,
      numero_identificacion,
      fecha_nacimiento,
      telefono,
      id_empresa,
      rol_id,
    } = req.body;

    if (!email || !password || !nombres || !apellidos) {
      return res.status(400).json({
        message: 'email, password, nombres y apellidos son obligatorios',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const nombreUsuario = nombre_usuario || email.split('@')[0];

    const duplicado = await repository.findDuplicado(email, nombreUsuario);
    if (duplicado) {
      return res.status(409).json({ message: 'El correo o nombre de usuario ya está registrado' });
    }

    let rol = null;
    if (rol_id) {
      rol = await repository.findRolActivo(rol_id);
      if (!rol) {
        return res.status(404).json({ message: 'El rol indicado no existe o está inactivo' });
      }
    }

    const usuario = await repository.create({
      nombre_usuario: nombreUsuario,
      email,
      password_hash: await bcrypt.hash(password, BCRYPT_ROUNDS),
      nombres,
      apellidos,
      tipo_identificacion,
      numero_identificacion,
      fecha_nacimiento,
      telefono,
      id_empresa,
      activo: true,
    });

    if (rol) {
      await repository.asignarRol({
        usuario_id: usuario.id,
        rol_id: rol.id,
        id_empresa: usuario.id_empresa,
      });
    }

    const usuarioCompleto = await repository.findByIdWithSeguridad(usuario.id);

    return res.status(201).json(buildAuthResponse(usuarioCompleto));
  } catch (error) {
    next(error);
  }
};

module.exports = register;
