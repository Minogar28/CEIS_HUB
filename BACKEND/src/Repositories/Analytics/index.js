const { DailyVisit } = require('../../Models');

/** Suma en una sola sentencia: dos visitas simultáneas no se pisan. */
const increment = ({ companyId, date, module, role, sessions }) =>
  DailyVisit.sequelize.query(
    `INSERT INTO auditoria.visitas_diarias AS v (id_empresa, fecha, modulo, rol, vistas, sesiones)
     VALUES (:companyId, :date, :module, :role, 1, :sessions)
     ON CONFLICT (id_empresa, fecha, modulo, rol)
     DO UPDATE SET vistas = v.vistas + 1, sesiones = v.sesiones + EXCLUDED.sesiones`,
    { replacements: { companyId, date, module, role, sessions } }
  );

const GROUPS = { date: 'fecha::text', module: 'modulo', role: 'rol' };

/** Totales del rango por día, módulo o rol. La fila `total` cuenta el sitio completo. */
const sumBy = async (group, { companyId, from, to }) => {
  const [rows] = await DailyVisit.sequelize.query(
    `SELECT ${GROUPS[group]} AS key, SUM(vistas)::int AS views, SUM(sesiones)::int AS sessions
       FROM auditoria.visitas_diarias
      WHERE id_empresa = :companyId AND fecha BETWEEN :from AND :to
        AND modulo ${group === 'module' ? '<>' : '='} 'total'
      GROUP BY 1 ORDER BY 2 DESC, 1`,
    { replacements: { companyId, from, to } }
  );
  return rows;
};

const roleLabels = async (companyId) => {
  const [rows] = await DailyVisit.sequelize.query(
    'SELECT slug, nombre AS name FROM seguridad.roles WHERE COALESCE(id_empresa, 0) = :companyId',
    { replacements: { companyId } }
  );
  return Object.fromEntries(rows.map((r) => [r.slug, r.name]));
};

module.exports = { increment, sumBy, roleLabels };
