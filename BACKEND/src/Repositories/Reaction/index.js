const sequelize = require('../../Database/postgres/sequelize');

/** Totales por contenido y, si hay usuario, lo que él marcó. */
const summaries = async ({ type, ids, companyId, userId }) => {
  if (!ids.length) return [];
  const [rows] = await sequelize.query(
    `SELECT entidad_id AS id,
            count(*) FILTER (WHERE me_gusta) AS likes,
            COALESCE(bool_or(me_gusta AND usuario_id = :userId), false) AS liked,
            avg(calificacion) AS average,
            count(calificacion) AS ratings,
            max(calificacion) FILTER (WHERE usuario_id = :userId) AS mine
       FROM contenido.reacciones
      WHERE tipo = :type AND entidad_id IN (:ids) AND COALESCE(id_empresa, 0) = COALESCE(:companyId, 0)
      GROUP BY entidad_id`,
    { replacements: { type, ids, companyId: companyId ?? null, userId: userId ?? null } }
  );
  return rows;
};

/** Guarda el cambio y borra la fila si ya no queda ni corazón ni calificación. */
const save = (row) =>
  sequelize.transaction(async (t) => {
    const replacements = { ...row, companyId: row.companyId ?? null };
    await sequelize.query(
      `INSERT INTO contenido.reacciones (id_empresa, tipo, entidad_id, usuario_id, me_gusta, calificacion)
       VALUES (:companyId, :type, :entityId, :userId, COALESCE(:liked, false), :rating)
       ON CONFLICT (tipo, entidad_id, usuario_id) DO UPDATE SET
         me_gusta = COALESCE(:liked, contenido.reacciones.me_gusta),
         calificacion = CASE WHEN :setRating THEN :rating ELSE contenido.reacciones.calificacion END,
         fecha_actualizacion = now()`,
      { replacements: { liked: null, rating: null, setRating: false, ...replacements }, transaction: t }
    );
    await sequelize.query(
      `DELETE FROM contenido.reacciones
        WHERE tipo = :type AND entidad_id = :entityId AND usuario_id = :userId AND NOT me_gusta AND calificacion IS NULL`,
      { replacements, transaction: t }
    );
  });

/** Al borrar un contenido sus reacciones dejan de tener sentido. */
const removeFor = (type, entityId, options = {}) =>
  sequelize.query('DELETE FROM contenido.reacciones WHERE tipo = :type AND entidad_id = :entityId', {
    replacements: { type, entityId },
    ...options,
  });

module.exports = { summaries, save, removeFor };
