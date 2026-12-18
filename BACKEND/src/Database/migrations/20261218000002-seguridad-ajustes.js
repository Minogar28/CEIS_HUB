/**
 * Ajustes del schema `seguridad` para la API del frontend:
 * - usuarios: código estudiantil, semestre, fecha de nacimiento como DATE, borrado lógico.
 * - roles: slug estable e is_system (roles protegidos).
 * - TIMESTAMP → TIMESTAMPTZ (todas las fechas viajan en UTC).
 * - Unicidad garantizada en BD, no solo en el código.
 * - Tokens de restablecimiento de contraseña (se guarda el hash, nunca el token).
 */
const TABLES = ['usuarios', 'roles', 'permisos', 'modulos', 'usuario_rol', 'rol_permiso', 'rol_modulo'];

module.exports = {
  up: async ({ sequelize }) => {
    const tz = TABLES.map(
      (t) => `ALTER TABLE seguridad.${t}
        ALTER COLUMN fecha_creacion TYPE TIMESTAMPTZ USING fecha_creacion AT TIME ZONE 'UTC',
        ALTER COLUMN fecha_actualizacion TYPE TIMESTAMPTZ USING fecha_actualizacion AT TIME ZONE 'UTC';`
    ).join('\n');

    await sequelize.query(`
      ${tz}
      ALTER TABLE seguridad.usuarios
        ALTER COLUMN ultimo_acceso TYPE TIMESTAMPTZ USING ultimo_acceso AT TIME ZONE 'UTC';
      ALTER TABLE seguridad.usuario_rol
        ALTER COLUMN fecha_asignacion TYPE TIMESTAMPTZ USING fecha_asignacion AT TIME ZONE 'UTC';
      ALTER TABLE seguridad.rol_permiso
        ALTER COLUMN fecha_asignacion TYPE TIMESTAMPTZ USING fecha_asignacion AT TIME ZONE 'UTC';
      ALTER TABLE seguridad.rol_modulo
        ALTER COLUMN fecha_asignacion TYPE TIMESTAMPTZ USING fecha_asignacion AT TIME ZONE 'UTC';

      ALTER TABLE seguridad.usuarios
        ADD COLUMN IF NOT EXISTS codigo_estudiante VARCHAR(20),
        ADD COLUMN IF NOT EXISTS semestre SMALLINT CHECK (semestre IS NULL OR semestre BETWEEN 1 AND 12),
        ADD COLUMN IF NOT EXISTS fecha_eliminacion TIMESTAMPTZ;

      ALTER TABLE seguridad.usuarios ALTER COLUMN fecha_nacimiento DROP DEFAULT;
      ALTER TABLE seguridad.usuarios ALTER COLUMN fecha_nacimiento DROP NOT NULL;
      ALTER TABLE seguridad.usuarios ALTER COLUMN fecha_nacimiento TYPE DATE
        USING CASE WHEN fecha_nacimiento ~ '^\\d{4}-\\d{2}-\\d{2}$' THEN fecha_nacimiento::date ELSE NULL END;

      ALTER TABLE seguridad.roles
        ADD COLUMN IF NOT EXISTS slug VARCHAR(60),
        ADD COLUMN IF NOT EXISTS is_system BOOLEAN NOT NULL DEFAULT false;
      ALTER TABLE seguridad.roles ALTER COLUMN nombre TYPE VARCHAR(80);

      UPDATE seguridad.roles
         SET slug = trim(both '-' from regexp_replace(lower(unaccent(nombre)), '[^a-z0-9]+', '-', 'g'))
       WHERE slug IS NULL;
      ALTER TABLE seguridad.roles ALTER COLUMN slug SET NOT NULL;

      ALTER TABLE seguridad.permisos ALTER COLUMN codigo TYPE VARCHAR(100);
      ALTER TABLE seguridad.permisos ALTER COLUMN nombre TYPE VARCHAR(150);

      CREATE UNIQUE INDEX IF NOT EXISTS uq_usuarios_email
        ON seguridad.usuarios (COALESCE(id_empresa, 0), lower(email));
      CREATE UNIQUE INDEX IF NOT EXISTS uq_usuarios_nombre_usuario
        ON seguridad.usuarios (COALESCE(id_empresa, 0), lower(nombre_usuario));
      CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_slug
        ON seguridad.roles (COALESCE(id_empresa, 0), slug);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_permisos_codigo ON seguridad.permisos (codigo);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_usuario_rol ON seguridad.usuario_rol (usuario_id, rol_id);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_rol_permiso ON seguridad.rol_permiso (rol_id, permiso_id);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_rol_modulo ON seguridad.rol_modulo (rol_id, modulo_id);

      -- Las asignaciones se borran con su usuario / rol
      ALTER TABLE seguridad.usuario_rol DROP CONSTRAINT IF EXISTS usuario_rol_usuario_id_fkey;
      ALTER TABLE seguridad.usuario_rol ADD CONSTRAINT usuario_rol_usuario_id_fkey
        FOREIGN KEY (usuario_id) REFERENCES seguridad.usuarios(id) ON DELETE CASCADE;
      ALTER TABLE seguridad.usuario_rol DROP CONSTRAINT IF EXISTS usuario_rol_rol_id_fkey;
      ALTER TABLE seguridad.usuario_rol ADD CONSTRAINT usuario_rol_rol_id_fkey
        FOREIGN KEY (rol_id) REFERENCES seguridad.roles(id) ON DELETE CASCADE;
      ALTER TABLE seguridad.rol_permiso DROP CONSTRAINT IF EXISTS rol_permiso_rol_id_fkey;
      ALTER TABLE seguridad.rol_permiso ADD CONSTRAINT rol_permiso_rol_id_fkey
        FOREIGN KEY (rol_id) REFERENCES seguridad.roles(id) ON DELETE CASCADE;
      ALTER TABLE seguridad.rol_modulo DROP CONSTRAINT IF EXISTS rol_modulo_rol_id_fkey;
      ALTER TABLE seguridad.rol_modulo ADD CONSTRAINT rol_modulo_rol_id_fkey
        FOREIGN KEY (rol_id) REFERENCES seguridad.roles(id) ON DELETE CASCADE;

      CREATE TABLE IF NOT EXISTS seguridad.restablecimientos_clave (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES seguridad.usuarios(id) ON DELETE CASCADE,
        token_hash CHAR(64) NOT NULL UNIQUE,
        expira_en TIMESTAMPTZ NOT NULL,
        usado_en TIMESTAMPTZ,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_restablecimientos_usuario ON seguridad.restablecimientos_clave (usuario_id);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      DROP TABLE IF EXISTS seguridad.restablecimientos_clave;
      DROP INDEX IF EXISTS seguridad.uq_usuarios_email, seguridad.uq_usuarios_nombre_usuario,
        seguridad.uq_roles_slug, seguridad.uq_permisos_codigo, seguridad.uq_usuario_rol,
        seguridad.uq_rol_permiso, seguridad.uq_rol_modulo;
      ALTER TABLE seguridad.roles DROP COLUMN IF EXISTS slug, DROP COLUMN IF EXISTS is_system;
      ALTER TABLE seguridad.usuarios DROP COLUMN IF EXISTS codigo_estudiante,
        DROP COLUMN IF EXISTS semestre, DROP COLUMN IF EXISTS fecha_eliminacion;
    `);
  },
};
