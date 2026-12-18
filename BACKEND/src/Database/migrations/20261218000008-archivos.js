module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      -- Archivos públicos del contenido: fotos (perfil, logos, portadas) y adjuntos
      -- (PDF/Office) de noticias, eventos y semilleros. El binario vive en el almacenamiento.
      CREATE TABLE IF NOT EXISTS contenido.archivos (
        id SERIAL PRIMARY KEY,
        id_externo VARCHAR(200) NOT NULL UNIQUE,
        nombre VARCHAR(255) NOT NULL,
        mime_type VARCHAR(150) NOT NULL,
        tamano_bytes BIGINT NOT NULL,
        uso VARCHAR(10) NOT NULL CHECK (uso IN ('imagen', 'adjunto')),
        entidad VARCHAR(20) CHECK (entidad IN ('news', 'events', 'seedbeds')),
        entidad_id INTEGER,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ,
        CHECK (uso = 'imagen' OR (entidad IS NOT NULL AND entidad_id IS NOT NULL))
      );
      CREATE INDEX IF NOT EXISTS idx_archivos_entidad ON contenido.archivos (entidad, entidad_id) WHERE uso = 'adjunto';

      -- Los eventos no tenían imagen de portada
      ALTER TABLE contenido.eventos ADD COLUMN IF NOT EXISTS imagen_url TEXT;
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      DROP TABLE IF EXISTS contenido.archivos;
      ALTER TABLE contenido.eventos DROP COLUMN IF EXISTS imagen_url;
    `);
  },
};
