module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE SCHEMA IF NOT EXISTS contenido;

      CREATE TABLE IF NOT EXISTS contenido.noticias (
        id SERIAL PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        slug VARCHAR(220) NOT NULL,
        categoria VARCHAR(40) NOT NULL,
        fecha_publicacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        autor_nombre VARCHAR(120) NOT NULL,
        autor_cargo VARCHAR(120) NOT NULL DEFAULT '',
        autor_avatar_url TEXT,
        tiempo_lectura VARCHAR(20) NOT NULL DEFAULT '',
        resumen VARCHAR(400) NOT NULL,
        contenido TEXT NOT NULL,
        imagen_url TEXT,
        destacada BOOLEAN NOT NULL DEFAULT false,
        etiquetas TEXT[] NOT NULL DEFAULT '{}',
        enlaces JSONB NOT NULL DEFAULT '[]'::jsonb,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_noticias_slug ON contenido.noticias (COALESCE(id_empresa, 0), slug);
      CREATE INDEX IF NOT EXISTS idx_noticias_fecha ON contenido.noticias (fecha_publicacion DESC);

      CREATE TABLE IF NOT EXISTS contenido.eventos (
        id SERIAL PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        slug VARCHAR(220) NOT NULL,
        tipo VARCHAR(30) NOT NULL,
        estado VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (estado IN ('open', 'closed', 'finished')),
        fecha_inicio DATE NOT NULL,
        fecha_fin DATE,
        hora VARCHAR(60) NOT NULL DEFAULT '',
        lugar VARCHAR(200) NOT NULL DEFAULT '',
        es_virtual BOOLEAN NOT NULL DEFAULT false,
        enlace_virtual TEXT,
        descripcion VARCHAR(400) NOT NULL,
        descripcion_completa TEXT NOT NULL DEFAULT '',
        cupos INTEGER CHECK (cupos IS NULL OR cupos > 0),
        ponente JSONB,
        requisitos TEXT[] NOT NULL DEFAULT '{}',
        etiquetas TEXT[] NOT NULL DEFAULT '{}',
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_eventos_slug ON contenido.eventos (COALESCE(id_empresa, 0), slug);
      CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON contenido.eventos (fecha_inicio);

      CREATE TABLE IF NOT EXISTS contenido.inscripciones_evento (
        id SERIAL PRIMARY KEY,
        evento_id INTEGER NOT NULL REFERENCES contenido.eventos(id) ON DELETE CASCADE,
        nombre VARCHAR(120) NOT NULL,
        email VARCHAR(255) NOT NULL,
        codigo_estudiante VARCHAR(20) NOT NULL,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 12),
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_inscripciones_evento_codigo
        ON contenido.inscripciones_evento (evento_id, codigo_estudiante);

      CREATE TABLE IF NOT EXISTS contenido.mensajes_contacto (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(120) NOT NULL,
        email VARCHAR(255) NOT NULL,
        asunto VARCHAR(160) NOT NULL,
        mensaje TEXT NOT NULL,
        estado VARCHAR(20) NOT NULL DEFAULT 'nuevo' CHECK (estado IN ('nuevo', 'leido', 'archivado')),
        id_empresa INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_mensajes_contacto_estado ON contenido.mensajes_contacto (estado, fecha_creacion DESC);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP SCHEMA IF EXISTS contenido CASCADE;');
  },
};
