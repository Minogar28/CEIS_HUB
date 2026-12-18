const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS } = require('../../Shared/permissions');

/**
 * ¿Puede el usuario administrar ESTE semillero?
 * Misma regla que FRONTEND/src/helpers/seedbedPolicy.ts (canManageSeedbed):
 *   1. superadmin o seedbeds.update (global) → sí
 *   2. seedbeds.manage_own → solo si es tutor de ese semillero
 *   3. en otro caso → no
 */
const canManageSeedbed = (user, seedbedId) => {
  if (!user) return false;
  if (user.isSuperadmin || hasPermission(user, PERMISSIONS.SEEDBEDS_UPDATE)) return true;
  if (hasPermission(user, PERMISSIONS.SEEDBEDS_MANAGE_OWN)) {
    return user.tutoredSeedbedId !== null && Number(user.tutoredSeedbedId) === Number(seedbedId);
  }
  return false;
};

/** Revisión de postulaciones: permiso global o tutor de ese semillero. */
const canReviewApplications = (user, seedbedId) => {
  if (!user) return false;
  if (user.isSuperadmin || hasPermission(user, PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS)) return true;
  return canManageSeedbed(user, seedbedId);
};

/** ¿Ve todas las postulaciones o solo las de su semillero? */
const hasGlobalApplicationsAccess = (user) =>
  user.isSuperadmin || hasPermission(user, PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS);

module.exports = { canManageSeedbed, canReviewApplications, hasGlobalApplicationsAccess };
