/** Cuenta de Google conectada (una por empresa) y formularios publicados en Google Forms. */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.transaction(async (transaction) => {
      await sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS institucional.integracion_google (
          id_empresa INTEGER PRIMARY KEY,
          client_id VARCHAR(200),
          client_secret_cifrado TEXT,
          refresh_token_cifrado TEXT,
          cuenta_correo VARCHAR(255),
          scopes TEXT,
          carpeta_raiz_id VARCHAR(120),
          carpeta_documentos_id VARCHAR(120),
          carpeta_formularios_id VARCHAR(120),
          carpetas JSONB NOT NULL DEFAULT '[]'::jsonb,
          conectada_en TIMESTAMPTZ,
          sincronizada_en TIMESTAMPTZ,
          error_sincronizacion VARCHAR(500),
          usuario_actualizacion INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
          fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
          fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now()
        );

        CREATE TABLE IF NOT EXISTS contenido.formularios (
          id SERIAL PRIMARY KEY,
          id_empresa INTEGER,
          titulo VARCHAR(200) NOT NULL,
          descripcion TEXT NOT NULL DEFAULT '',
          preguntas JSONB NOT NULL DEFAULT '[]'::jsonb,
          estado VARCHAR(20) NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador', 'publicado', 'cerrado')),
          visible_sitio BOOLEAN NOT NULL DEFAULT false,
          google_form_id VARCHAR(120),
          url_respuesta VARCHAR(500),
          url_edicion VARCHAR(500),
          respuestas INTEGER NOT NULL DEFAULT 0,
          cambios_sin_publicar BOOLEAN NOT NULL DEFAULT false,
          publicado_en TIMESTAMPTZ,
          usuario_creacion INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
          usuario_actualizacion INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
          fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
          fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS idx_formularios_empresa ON contenido.formularios (id_empresa, estado);
        `,
        { transaction }
      );
    });
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP TABLE IF EXISTS contenido.formularios; DROP TABLE IF EXISTS institucional.integracion_google;');
  },
};
