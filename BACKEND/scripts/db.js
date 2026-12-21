/**
 * CLI de base de datos.
 *   node scripts/db.js migrate         aplica migraciones pendientes
 *   node scripts/db.js rollback        revierte la última migración
 *   node scripts/db.js seed            aplica seeders pendientes (permisos, roles, admin)
 *   node scripts/db.js status          lista migraciones aplicadas / pendientes
 *   node scripts/db.js create-db       crea la base configurada si no existe
 */
const { Client } = require('pg');
const config = require('../src/Config');

const createDatabase = async () => {
  const client = new Client({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: 'postgres',
    ssl: config.db.ssl ? { rejectUnauthorized: false } : undefined,
  });
  await client.connect();
  const exists = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [config.db.database]);
  if (!exists.rowCount) {
    await client.query(`CREATE DATABASE "${config.db.database.replace(/"/g, '')}"`);
    console.log(`Base de datos ${config.db.database} creada`);
  }
  await client.end();
};

const run = async () => {
  const command = process.argv[2];
  if (command === 'create-db') return createDatabase();

  const sequelize = require('../src/Database/postgres/sequelize');
  const { migrator, seeder } = require('../src/Database/migrator');
  try {
    if (command === 'migrate') await migrator.up();
    else if (command === 'rollback') await migrator.down();
    else if (command === 'seed') await seeder.up();
    else if (command === 'status') {
      console.log('Aplicadas:', (await migrator.executed()).map((m) => m.name));
      console.log('Pendientes:', (await migrator.pending()).map((m) => m.name));
      console.log('Seeders aplicados:', (await seeder.executed()).map((m) => m.name));
    } else {
      console.log('Uso: node scripts/db.js <migrate|rollback|seed|status|create-db>');
    }
  } finally {
    await sequelize.close();
  }
  return undefined;
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
