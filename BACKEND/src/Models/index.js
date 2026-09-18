const Usuario = require('./Usuario');
const Rol = require('./Rol');
const Permiso = require('./Permiso');
const Modulo = require('./Modulo');
const UsuarioRol = require('./UsuarioRol');
const RolPermiso = require('./RolPermiso');
const RolModulo = require('./RolModulo');

const models = {
  Usuario,
  Rol,
  Permiso,
  Modulo,
  UsuarioRol,
  RolPermiso,
  RolModulo,
};

// Registrar asociaciones de cada modelo
Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') model.associate(models);
});

module.exports = models;
