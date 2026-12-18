const AUDIT = `
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ`;

/*
 * Nombres y colores de las cinco áreas que el código traía fijas hasta ahora. Solo se usan para
 * describir las áreas que YA tienen asignaturas en la BD; no se crea ninguna que no esté en uso.
 */
const KNOWN_AREAS = {
  software: ['Ing. de Software y Programación', '#8b5cf6'],
  math: ['Matemáticas y Ciencias Básicas', '#3b82f6'],
  networks: ['Redes, Arquitectura y Hardware', '#10b981'],
  data: ['Sistemas de Información y Datos', '#f59e0b'],
  humanities: ['Gestión y Humanidades', '#ec4899'],
};

/** Catálogos que antes estaban fijos en el código y ahora se crean desde el panel. */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS institucional.catalogos (
        id SERIAL PRIMARY KEY,
        tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('research_lines', 'curriculum_areas', 'news_categories', 'event_types', 'document_categories')),
        clave VARCHAR(60) NOT NULL,
        nombre VARCHAR(80) NOT NULL,
        color VARCHAR(7),
        orden INTEGER NOT NULL DEFAULT 0,${AUDIT}
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_catalogos_clave ON institucional.catalogos (COALESCE(id_empresa, 0), tipo, clave);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_catalogos_nombre ON institucional.catalogos (COALESCE(id_empresa, 0), tipo, lower(nombre));

      -- Las áreas dejan de ser una lista fija
      ALTER TABLE academico.asignaturas DROP CONSTRAINT IF EXISTS asignaturas_area_check;
      ALTER TABLE academico.asignaturas ALTER COLUMN area TYPE VARCHAR(60);
    `);

    // Los valores que ya usan los registros pasan al catálogo, para que nada quede huérfano
    const slug = (column) => `trim(both '-' from regexp_replace(lower(translate(${column}, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun')), '[^a-z0-9]+', '-', 'g'))`;
    const fromColumn = (type, table, column) => `
      INSERT INTO institucional.catalogos (tipo, clave, nombre, orden, id_empresa, fecha_creacion)
      SELECT '${type}', left(${slug('valor')}, 60), left(valor, 80), (row_number() OVER (PARTITION BY id_empresa ORDER BY valor))::int, id_empresa, now()
        FROM (SELECT DISTINCT ${column} AS valor, id_empresa FROM ${table} WHERE coalesce(${column}, '') <> '') usados
      ON CONFLICT DO NOTHING;`;
    await sequelize.query(
      fromColumn('research_lines', 'semilleros.semilleros', 'linea_investigacion') +
        fromColumn('news_categories', 'contenido.noticias', 'categoria') +
        fromColumn('event_types', 'contenido.eventos', 'tipo') +
        fromColumn('document_categories', 'documental.documentos', 'categoria')
    );

    const [areas] = await sequelize.query('SELECT DISTINCT area, id_empresa FROM academico.asignaturas ORDER BY area');
    for (const [i, { area, id_empresa: companyId }] of areas.entries()) {
      const [name, color] = KNOWN_AREAS[area] || [area, '#64748b'];
      await sequelize.query(
        `INSERT INTO institucional.catalogos (tipo, clave, nombre, color, orden, id_empresa, fecha_creacion)
         VALUES ('curriculum_areas', :area, :name, :color, :order, :companyId, now()) ON CONFLICT DO NOTHING`,
        { replacements: { area, name, color, order: i + 1, companyId } }
      );
    }
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP TABLE IF EXISTS institucional.catalogos');
  },
};
