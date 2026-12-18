/** Comprobaciones de permiso reutilizables por middlewares y services. */
const hasPermission = (user, key) => Boolean(user && (user.isSuperadmin || user.permissions.has(key)));
const hasAnyPermission = (user, keys) => keys.some((key) => hasPermission(user, key));

/** Definir roles equivale a repartir permisos: solo estos dos roles pueden hacerlo, aunque otro tenga `roles.*`. */
const isRoleManager = (actor) => actor.isSuperadmin || actor.roleSlugs.includes('admin-ceis');

module.exports = { hasPermission, hasAnyPermission, isRoleManager };
