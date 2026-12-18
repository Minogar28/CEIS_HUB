const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const BoardPeriod = sequelize.define(
  'BoardPeriod',
  {
    id: id(),
    name: { type: DataTypes.STRING(60), allowNull: false, field: 'nombre' },
    startDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'fecha_inicio' },
    endDate: { type: DataTypes.DATEONLY, field: 'fecha_fin' },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    /** Fotos de grupo del periodo, en el orden en que se muestran. */
    groupPhotos: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'fotos_grupo' },
    isCurrent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'vigente' },
    ...audit(),
  },
  { schema: 'institucional', tableName: 'periodos_mesa' }
);

module.exports = BoardPeriod;
