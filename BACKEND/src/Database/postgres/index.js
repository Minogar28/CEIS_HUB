const { Pool } = require('pg');
const config = require('../../Config');

const pool = new Pool({
  host: config.db.postgres.host,
  port: config.db.postgres.port,
  database: config.db.postgres.database,
  user: config.db.postgres.user,
  password: config.db.postgres.password,
  ssl: false,
  idleTimeoutMillis: 60000,
  connectionTimeoutMillis: 20000,
  acquireTimeoutMillis: 60000,
  createTimeoutMillis: 30000,
  destroyTimeoutMillis: 5000,
  reapIntervalMillis: 1000,
  createRetryIntervalMillis: 200,
});

let _isConnected = false;

pool.on('error', (err) => {
  console.error(' Error inesperado en el pool de PostgreSQL:', err.message);
  _isConnected = false;
});

const connectToDatabase = async () => {
  try {
    const client = await pool.connect();
    client.release();
    console.log(" Conectado a PostgreSQL");
    _isConnected = true;
    return true;
  } catch (err) {
    console.error(" Error de conexión:", err.message);
    _isConnected = false;
    throw err;
  }
};

const getIsConnectedStatus = () => _isConnected;

module.exports = {
  connect: connectToDatabase,
  isConnected: getIsConnectedStatus,
  client: pool,
};