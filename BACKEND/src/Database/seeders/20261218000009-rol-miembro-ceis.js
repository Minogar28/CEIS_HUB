const { SYSTEM_ROLES, upsertRoles } = require('./20261218000002-roles-sistema');

/** Rol "Miembro CEIS" también en instalaciones previas (se asigna al registrar un integrante o representante). */
module.exports = {
  up: async ({ sequelize }) => upsertRoles(sequelize, SYSTEM_ROLES.filter((r) => r.slug === 'miembro-ceis')),
};
