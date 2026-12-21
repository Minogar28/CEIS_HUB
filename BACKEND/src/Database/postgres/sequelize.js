const { Sequelize } = require('sequelize');
const config = require('../../Config');
const logger = require('../../Shared/logger');

let connected = false;

const sequelize = new Sequelize(config.db.database, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'postgres',
  logging: config.db.logging ? (sql) => logger.info(sql) : false,
  dialectOptions: config.db.ssl ? { ssl: { rejectUnauthorized: false } } : {},
  define: {
    freezeTableName: true,
    timestamps: true,
  },
  pool: { max: 10, min: 0, idle: 10000, acquire: 30000 },
});

const connect = async () => {
  await sequelize.authenticate();
  connected = true;
  logger.info(`Conectado a PostgreSQL (${config.db.database})`);
  return true;
};

const isConnected = () => connected;

module.exports = sequelize;
module.exports.connect = connect;
module.exports.isConnected = isConnected;
