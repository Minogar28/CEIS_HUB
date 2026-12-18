module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE SCHEMA IF NOT EXISTS semilleros;

      CREATE TABLE IF NOT EXISTS semilleros.semilleros (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(200) NOT NULL,
        sigla VARCHAR(30) NOT NULL,
        slug VARCHAR(60) NOT NULL,
        linea_investigacion VARCHAR(80) NOT NULL,
        descripcion VARCHAR(220) NOT NULL,
        descripcion_completa TEXT NOT NULL DEFAULT '',
        lider_nombre VARCHAR(120) NOT NULL,
        lider_codigo VARCHAR(20) NOT NULL,
        lider_email VARCHAR(255) NOT NULL,
        estado VARCHAR(20) NOT NULL DEFAULT 'en_formacion'
          CHECK (estado IN ('activo', 'inactivo', 'en_formacion')),
        fecha_fundacion DATE NOT NULL,
        cupos INTEGER CHECK (cupos IS NULL OR cupos > 0),
        horario_reunion VARCHAR(200) NOT NULL DEFAULT '',
        lugar_reunion VARCHAR(200) NOT NULL DEFAULT '',
        email_contacto VARCHAR(255) NOT NULL,
        redes_sociales JSONB NOT NULL DEFAULT '{}'::jsonb,
        logo_url TEXT,
        etiquetas TEXT[] NOT NULL DEFAULT '{}',
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_semilleros_slug ON semilleros.semilleros (COALESCE(id_empresa, 0), slug);
      CREATE INDEX IF NOT EXISTS idx_semilleros_linea_estado ON semilleros.semilleros (linea_investigacion, estado);

      -- Un docente tutora a lo sumo un semillero (UNIQUE usuario_id)
      CREATE TABLE IF NOT EXISTS semilleros.tutores (
        id SERIAL PRIMARY KEY,
        semillero_id INTEGER NOT NULL REFERENCES semilleros.semilleros(id) ON DELETE CASCADE,
        usuario_id INTEGER NOT NULL UNIQUE REFERENCES seguridad.usuarios(id) ON DELETE CASCADE,
        departamento VARCHAR(200),
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_tutores_semillero ON semilleros.tutores (semillero_id);

      CREATE TABLE IF NOT EXISTS semilleros.integrantes (
        id SERIAL PRIMARY KEY,
        semillero_id INTEGER NOT NULL REFERENCES semilleros.semilleros(id) ON DELETE CASCADE,
        usuario_id INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
        nombre VARCHAR(120) NOT NULL,
        codigo_estudiante VARCHAR(20) NOT NULL,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 12),
        email VARCHAR(255) NOT NULL,
        rol VARCHAR(60) NOT NULL DEFAULT 'Investigador',
        fecha_ingreso TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ,
        UNIQUE (semillero_id, codigo_estudiante)
      );

      CREATE TABLE IF NOT EXISTS semilleros.proyectos (
        id SERIAL PRIMARY KEY,
        semillero_id INTEGER NOT NULL REFERENCES semilleros.semilleros(id) ON DELETE CASCADE,
        titulo VARCHAR(200) NOT NULL,
        descripcion TEXT NOT NULL DEFAULT '',
        anio SMALLINT NOT NULL,
        estado VARCHAR(20) NOT NULL CHECK (estado IN ('en_curso', 'finalizado', 'propuesto')),
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_proyectos_semillero ON semilleros.proyectos (semillero_id);

      CREATE TABLE IF NOT EXISTS semilleros.postulaciones (
        id SERIAL PRIMARY KEY,
        semillero_id INTEGER NOT NULL REFERENCES semilleros.semilleros(id) ON DELETE CASCADE,
        nombre_postulante VARCHAR(120) NOT NULL,
        email_postulante VARCHAR(255) NOT NULL,
        codigo_estudiante VARCHAR(20) NOT NULL,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 12),
        motivacion TEXT NOT NULL,
        estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
          CHECK (estado IN ('pendiente', 'aprobada', 'rechazada')),
        nota_revision TEXT,
        fecha_revision TIMESTAMPTZ,
        revisado_por INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
        id_empresa INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_postulaciones_pendiente
        ON semilleros.postulaciones (semillero_id, codigo_estudiante) WHERE estado = 'pendiente';
      CREATE INDEX IF NOT EXISTS idx_postulaciones_semillero_estado ON semilleros.postulaciones (semillero_id, estado);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP SCHEMA IF EXISTS semilleros CASCADE;');
  },
};
