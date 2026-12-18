const sequelize = require('../../Database/postgres/sequelize');
const { DataTypes } = require('../attributes');

/** Visitas de un día por módulo y rol (auditoria.visitas_diarias). Solo contadores. */
const DailyVisit = sequelize.define(
  'DailyVisit',
  {
    companyId: { type: DataTypes.INTEGER, primaryKey: true, field: 'id_empresa' },
    date: { type: DataTypes.DATEONLY, primaryKey: true, field: 'fecha' },
    module: { type: DataTypes.STRING(30), primaryKey: true, field: 'modulo' },
    role: { type: DataTypes.STRING(100), primaryKey: true, field: 'rol' },
    views: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'vistas' },
    sessions: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'sesiones' },
  },
  { schema: 'auditoria', tableName: 'visitas_diarias', timestamps: false }
);

module.exports = DailyVisit;
