const path = require('path');
const { Umzug, SequelizeStorage } = require('umzug');
const sequelize = require('./postgres/sequelize');
const logger = require('../Shared/logger');

const build = (folder, tableName) =>
  new Umzug({
    migrations: {
      glob: ['*.js', { cwd: path.join(__dirname, folder) }],
      resolve: ({ name, path: file, context }) => {
        const mod = require(file); // eslint-disable-line global-require
        return { name, up: () => mod.up(context), down: () => mod.down && mod.down(context) };
      },
    },
    context: { queryInterface: sequelize.getQueryInterface(), sequelize },
    storage: new SequelizeStorage({ sequelize, tableName, schema: 'public' }),
    logger: { info: (e) => logger.info(`${e.event} ${e.name || ''}`), warn: logger.warn, error: logger.error, debug: () => {} },
  });

/** Migraciones de esquema (versionadas en public.migraciones). */
const migrator = build('migrations', 'migraciones');
/** Datos base: permisos, roles de sistema, admin (versionados en public.seeders). */
const seeder = build('seeders', 'seeders');

module.exports = { migrator, seeder };
