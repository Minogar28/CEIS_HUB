const { Sequelize } = require('sequelize');
const config = require('../../Config');

let _isConnected = false;

const sequelize = new Sequelize(
  config.db.postgres.database,
  config.db.postgres.user,
  config.db.postgres.password,
  {
    host: config.db.postgres.host,
    port: config.db.postgres.port,
    dialect: 'postgres',
    logging: config.server.enableDebugMode ? console.log : false,
    define: {
      freezeTableName: true,
      timestamps: true,
      createdAt: 'fecha_creacion',
      updatedAt: 'fecha_actualizacion',
    },
    pool: {
      max: 10,
      min: 0,
      idle: 60000,
      acquire: 60000,
    },
  }
);

const connect = async () => {
  try {
    await sequelize.authenticate();
    console.log(' Conectado a PostgreSQL (Sequelize)');
    _isConnected = true;
    return true;
  } catch (err) {
    console.error(' Error de conexión:', err.message);
    _isConnected = false;
    throw err;
  }
};

const isConnected = () => _isConnected;

module.exports = sequelize;
module.exports.connect = connect;
module.exports.isConnected = isConnected;
