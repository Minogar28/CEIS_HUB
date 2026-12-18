/**
 * Línea base del schema `seguridad`: equivale al antiguo schema.sql.
 * Idempotente (IF NOT EXISTS) para poder aplicarse sobre una BD que ya tenía las tablas.
 */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE EXTENSION IF NOT EXISTS unaccent;
      CREATE SCHEMA IF NOT EXISTS seguridad;

      CREATE TABLE IF NOT EXISTS seguridad.usuarios (
        id SERIAL PRIMARY KEY,
        nombre_usuario VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password_hash TEXT NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT true,
        ultimo_acceso TIMESTAMP,
        id_empresa INTEGER,
        nombres VARCHAR(100) NOT NULL DEFAULT '',
        apellidos VARCHAR(100) NOT NULL DEFAULT '',
        tipo_identificacion VARCHAR(20) NOT NULL DEFAULT '',
        numero_identificacion VARCHAR(20) NOT NULL DEFAULT '',
        fecha_nacimiento VARCHAR(20) NOT NULL DEFAULT '',
        telefono VARCHAR(20) NOT NULL DEFAULT '',
        usuario_callcenter VARCHAR(150),
        contrasena_callcenter TEXT,
        password_callcenter VARCHAR(255),
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS seguridad.roles (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(50) NOT NULL,
        descripcion TEXT,
        activo BOOLEAN NOT NULL DEFAULT true,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS seguridad.permisos (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        codigo VARCHAR(50) NOT NULL,
        descripcion TEXT,
        modulo VARCHAR(50),
        activo BOOLEAN NOT NULL DEFAULT true,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS seguridad.modulos (
        id SERIAL PRIMARY KEY,
        nombre_modulo VARCHAR(100) NOT NULL,
        parent_id INTEGER REFERENCES seguridad.modulos(id),
        estado BOOLEAN NOT NULL DEFAULT true,
        tipo VARCHAR(20) NOT NULL CONSTRAINT modulos_tipo_check CHECK (tipo IN ('item', 'parent')),
        ruta VARCHAR(255),
        icono VARCHAR(50),
        orden INTEGER NOT NULL DEFAULT 0,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS seguridad.usuario_rol (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES seguridad.usuarios(id),
        rol_id INTEGER NOT NULL REFERENCES seguridad.roles(id),
        fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        asignado_por INTEGER,
        id_empresa INTEGER,
        estado_activo BOOLEAN NOT NULL DEFAULT true,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS seguridad.rol_permiso (
        id SERIAL PRIMARY KEY,
        rol_id INTEGER NOT NULL REFERENCES seguridad.roles(id),
        permiso_id INTEGER NOT NULL REFERENCES seguridad.permisos(id),
        fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        id_empresa INTEGER,
        estado_activo BOOLEAN NOT NULL DEFAULT true,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS seguridad.rol_modulo (
        id SERIAL PRIMARY KEY,
        rol_id INTEGER NOT NULL REFERENCES seguridad.roles(id),
        modulo_id INTEGER NOT NULL REFERENCES seguridad.modulos(id),
        fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        id_empresa INTEGER,
        estado_activo BOOLEAN NOT NULL DEFAULT true,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_usuarios_empresa ON seguridad.usuarios(id_empresa);
      CREATE INDEX IF NOT EXISTS idx_usuarios_email ON seguridad.usuarios(email);
      CREATE INDEX IF NOT EXISTS idx_roles_empresa ON seguridad.roles(id_empresa);
      CREATE INDEX IF NOT EXISTS idx_permisos_empresa ON seguridad.permisos(id_empresa);
      CREATE INDEX IF NOT EXISTS idx_permisos_codigo ON seguridad.permisos(codigo);
      CREATE INDEX IF NOT EXISTS idx_modulos_empresa ON seguridad.modulos(id_empresa);
      CREATE INDEX IF NOT EXISTS idx_modulos_parent ON seguridad.modulos(parent_id);
      CREATE INDEX IF NOT EXISTS idx_usuario_rol_usuario ON seguridad.usuario_rol(usuario_id);
      CREATE INDEX IF NOT EXISTS idx_usuario_rol_rol ON seguridad.usuario_rol(rol_id);
      CREATE INDEX IF NOT EXISTS idx_rol_permiso_rol ON seguridad.rol_permiso(rol_id);
      CREATE INDEX IF NOT EXISTS idx_rol_permiso_permiso ON seguridad.rol_permiso(permiso_id);
      CREATE INDEX IF NOT EXISTS idx_rol_modulo_rol ON seguridad.rol_modulo(rol_id);
      CREATE INDEX IF NOT EXISTS idx_rol_modulo_modulo ON seguridad.rol_modulo(modulo_id);
    `);
  },
  down: async () => {
    // La línea base no se revierte: borraría los datos de seguridad existentes.
  },
};
