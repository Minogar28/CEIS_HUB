/** Comprobaciones de permiso reutilizables por middlewares y services. */
const hasPermission = (user, key) => Boolean(user && (user.isSuperadmin || user.permissions.has(key)));
const hasAnyPermission = (user, keys) => keys.some((key) => hasPermission(user, key));

module.exports = { hasPermission, hasAnyPermission };
