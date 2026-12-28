/**
 * Mappers del módulo de seguridad: Model → DTO del contrato (FRONTEND/src/types/security.types.ts
 * y auth.types.ts). Nunca incluyen passwordHash ni credenciales.
 */
const iso = (value) => (value ? new Date(value).toISOString() : undefined);

const activePermissionKeys = (role) =>
  (role.permissions || []).filter((p) => p.isActive !== false).map((p) => p.key);

const toRoleDto = (role) => ({
  id: String(role.id),
  slug: role.slug,
  name: role.name,
  description: role.description || '',
  permissions: activePermissionKeys(role),
  isSystem: Boolean(role.isSystem),
  isActive: role.isActive !== false,
  usersCount: role.get && role.get('usersCount') !== undefined ? Number(role.get('usersCount')) : undefined,
  createdAt: iso(role.createdAt),
  updatedAt: iso(role.updatedAt),
});

const fullName = (user) => `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;

const isSuperadmin = (user) => (user.roles || []).some((r) => r.slug === 'superadmin');

const toUserAccountDto = (user) => ({
  id: String(user.id),
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
  name: fullName(user),
  email: user.email,
  studentCode: user.studentCode || undefined,
  semester: user.semester || undefined,
  shift: user.shift || undefined,
  documentType: user.documentType || undefined,
  documentNumber: user.documentNumber || undefined,
  phone: user.phone || undefined,
  avatarUrl: user.avatarUrl || undefined,
  birthDate: user.birthDate || undefined,
  status: user.isActive ? 'active' : 'inactive',
  roles: (user.roles || []).map(toRoleDto),
  isSuperadmin: isSuperadmin(user),
  tutoredSeedbedId: user.tutorship ? String(user.tutorship.seedbedId) : null,
  lastLoginAt: iso(user.lastLoginAt),
  createdAt: iso(user.createdAt),
  updatedAt: iso(user.updatedAt),
});

/** Usuario autenticado: la cuenta + la unión deduplicada de permisos de sus roles. */
const toAuthUserDto = (user) => {
  const account = toUserAccountDto(user);
  const permissions = [...new Set((user.roles || []).flatMap(activePermissionKeys))];
  // Solo la sesión propia lo necesita: la interfaz pide cambiar la clave inicial
  return { ...account, permissions, mustChangePassword: Boolean(user.mustChangePassword) };
};

module.exports = { toRoleDto, toUserAccountDto, toAuthUserDto, isSuperadmin, fullName };
