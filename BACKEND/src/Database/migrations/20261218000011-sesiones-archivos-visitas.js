/** Columnas que guardan la URL de una foto subida (`/api/files/…`). */
const IMAGE_COLUMNS = [
  ['institucional.integrantes_mesa', 'avatar_url'],
  ['institucional.periodos_mesa', 'foto_grupo_url'],
  ['institucional.representantes_semestre', 'foto_url'],
  ['contenido.noticias', 'imagen_url'],
  ['contenido.noticias', 'autor_avatar_url'],
  ['contenido.eventos', 'imagen_url'],
  ['semilleros.semilleros', 'logo_url'],
];

module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.transaction(async (transaction) => {
      await sequelize.query(
        `
        -- Sesiones del navegador: solo el hash del refresh token, que rota en cada uso
        CREATE TABLE IF NOT EXISTS seguridad.sesiones (
          id SERIAL PRIMARY KEY,
          usuario_id INTEGER NOT NULL REFERENCES seguridad.usuarios(id) ON DELETE CASCADE,
          token_hash CHAR(64) NOT NULL UNIQUE,
          token_hash_anterior CHAR(64),
          rotado_en TIMESTAMPTZ,
          expira_en TIMESTAMPTZ NOT NULL,
          revocada_en TIMESTAMPTZ,
          fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS idx_sesiones_usuario ON seguridad.sesiones (usuario_id);
        CREATE INDEX IF NOT EXISTS idx_sesiones_hash_anterior ON seguridad.sesiones (token_hash_anterior);

        -- Identificador público aleatorio: el id secuencial permitía enumerar archivos
        ALTER TABLE contenido.archivos ADD COLUMN IF NOT EXISTS id_publico UUID NOT NULL DEFAULT gen_random_uuid();
        CREATE UNIQUE INDEX IF NOT EXISTS uq_archivos_id_publico ON contenido.archivos (id_publico);

        -- Documentos que se muestran en el sitio público ("Sobre el CEIS")
        ALTER TABLE documental.documentos ADD COLUMN IF NOT EXISTS publico BOOLEAN NOT NULL DEFAULT false;
        CREATE INDEX IF NOT EXISTS idx_documentos_publicos ON documental.documentos (id_empresa) WHERE publico;

        -- Visitas agregadas por día, módulo y rol. Sin usuario, IP ni identificador de sesión
        CREATE TABLE IF NOT EXISTS auditoria.visitas_diarias (
          id_empresa INTEGER NOT NULL,
          fecha DATE NOT NULL,
          modulo VARCHAR(30) NOT NULL,
          rol VARCHAR(100) NOT NULL,
          vistas INTEGER NOT NULL DEFAULT 0,
          sesiones INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (id_empresa, fecha, modulo, rol)
        );

        CREATE INDEX IF NOT EXISTS idx_registros_fecha ON auditoria.registros (fecha_creacion DESC);
        `,
        { transaction }
      );
      for (const [table, column] of IMAGE_COLUMNS) {
        await sequelize.query(
          `UPDATE ${table} t SET ${column} = '/api/files/' || a.id_publico
             FROM contenido.archivos a WHERE t.${column} = '/api/files/' || a.id`,
          { transaction }
        );
      }
    });
  },
  down: async ({ sequelize }) => {
    await sequelize.transaction(async (transaction) => {
      for (const [table, column] of IMAGE_COLUMNS) {
        await sequelize.query(
          `UPDATE ${table} t SET ${column} = '/api/files/' || a.id
             FROM contenido.archivos a WHERE t.${column} = '/api/files/' || a.id_publico`,
          { transaction }
        );
      }
      await sequelize.query(
        `
        DROP INDEX IF EXISTS auditoria.idx_registros_fecha;
        DROP TABLE IF EXISTS auditoria.visitas_diarias;
        ALTER TABLE documental.documentos DROP COLUMN IF EXISTS publico;
        ALTER TABLE contenido.archivos DROP COLUMN IF EXISTS id_publico;
        DROP TABLE IF EXISTS seguridad.sesiones;
        `,
        { transaction }
      );
    });
  },
};
