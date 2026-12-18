/** Corazones y calificaciones de noticias, eventos y semilleros: una fila por persona y contenido. */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS contenido.reacciones (
        id_empresa INTEGER,
        tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('news', 'events', 'seedbeds')),
        entidad_id INTEGER NOT NULL,
        usuario_id INTEGER NOT NULL REFERENCES seguridad.usuarios(id) ON DELETE CASCADE,
        me_gusta BOOLEAN NOT NULL DEFAULT false,
        calificacion SMALLINT CHECK (calificacion BETWEEN 1 AND 5),
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (tipo, entidad_id, usuario_id)
      );
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP TABLE IF EXISTS contenido.reacciones;');
  },
};
