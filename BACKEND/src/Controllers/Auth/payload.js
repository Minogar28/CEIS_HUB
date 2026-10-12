const jwt = require('jsonwebtoken');
const config = require('../../Config');

/** 'Docente Tutor' -> 'docente-tutor' (slug estable para el frontend). */
const slugify = (value) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Respuesta de autenticación compartida por login y register:
 * { token, user } con roles y la unión de permisos (códigos) ya resueltos.
 */
const buildAuthResponse = (usuario) => {
  const roles = (usuario.roles || []).map((rol) => ({
    id: String(rol.id),
    slug: slugify(rol.nombre),
    name: rol.nombre,
    description: rol.descripcion || '',
  }));

  const permissions = [
    ...new Set(
      (usuario.roles || []).flatMap((rol) =>
        (rol.permisos || []).map((permiso) => permiso.codigo)
      )
    ),
  ];

  const token = jwt.sign(
    {
      sub: usuario.id,
      nombre_usuario: usuario.nombre_usuario,
      id_empresa: usuario.id_empresa,
      roles: roles.map((r) => r.slug),
      permisos: permissions,
    },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiresIn }
  );

  return {
    token,
    user: {
      id: String(usuario.id),
      name: `${usuario.nombres} ${usuario.apellidos}`.trim() || usuario.nombre_usuario,
      email: usuario.email,
      studentCode: usuario.numero_identificacion || undefined,
      roles,
      permissions,
      isSuperadmin: roles.some((r) => r.slug === 'superadmin'),
      status: 'active',
    },
  };
};

module.exports = { buildAuthResponse };
