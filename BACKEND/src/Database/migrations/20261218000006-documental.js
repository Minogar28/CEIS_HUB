module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE SCHEMA IF NOT EXISTS documental;
      -- Espejo de metadatos: el binario vive en el almacenamiento (Drive o disco local).
      CREATE TABLE IF NOT EXISTS documental.documentos (
        id SERIAL PRIMARY KEY,
        id_externo VARCHAR(200) NOT NULL UNIQUE,
        nombre VARCHAR(255) NOT NULL,
        tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('file', 'folder')),
        mime_type VARCHAR(150),
        tamano_bytes BIGINT,
        categoria VARCHAR(40),
        descripcion TEXT,
        carpeta_padre_id INTEGER REFERENCES documental.documentos(id) ON DELETE CASCADE,
        subido_por INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_documentos_padre ON documental.documentos (carpeta_padre_id, tipo, nombre);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_documentos_carpeta_nombre
        ON documental.documentos (COALESCE(id_empresa, 0), COALESCE(carpeta_padre_id, 0), lower(nombre))
        WHERE tipo = 'folder';
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP SCHEMA IF EXISTS documental CASCADE;');
  },
};
