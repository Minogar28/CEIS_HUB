/**
 * Prepara una BD de pruebas limpia (<DB_NAME>_TEST): la crea si no existe,
 * borra los schemas de la app y aplica migraciones + seeders desde cero.
 */
module.exports = async () => {
  require('./setupEnv');
  const { Client } = require('pg');
  const config = require('../src/Config');

  const admin = new Client({ host: config.db.host, port: config.db.port, user: config.db.user, password: config.db.password, database: 'postgres' });
  await admin.connect();
  const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [config.db.database]);
  if (!exists.rowCount) await admin.query(`CREATE DATABASE "${config.db.database}"`);
  await admin.end();

  const sequelize = require('../src/Database/postgres/sequelize');
  await sequelize.query(`
    DROP SCHEMA IF EXISTS academico, contenido, documental, semilleros, institucional, auditoria, seguridad CASCADE;
    DROP TABLE IF EXISTS public.migraciones, public.seeders;
  `);
  const { migrator, seeder } = require('../src/Database/migrator');
  await migrator.up();
  await seeder.up();
  // Las pruebas usan los catálogos de ejemplo (una BD real los crea desde el panel)
  await require('../scripts/seed-catalogs').seedCatalogs(sequelize, config.companyId);
  await sequelize.close();
};
