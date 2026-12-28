import type { PermissionKey } from '@/helpers/permissions';

/** Estado de una cuenta de usuario. */
export type UserStatus = 'active' | 'inactive';

/**
 * Rol dinámico definido desde el módulo de Seguridad.
 * Sustituye a la unión literal de roles que existía antes.
 */
export interface Role {
  id: string;
  /** Identificador estable en minúsculas: 'superadmin', 'estudiante'… */
  slug: string;
  name: string;
  description: string;
  permissions: PermissionKey[];
  /** Los roles de sistema no se pueden eliminar ni renombrar. */
  isSystem: boolean;
  isActive?: boolean;
  /** Cantidad de usuarios que lo tienen asignado (lo calcula el backend). */
  usersCount?: number;
  createdAt: string;
  updatedAt?: string;
}

/** Fila del listado de usuarios en el panel de Seguridad. */
export interface UserAccount {
  id: string;
  username?: string;
  firstName: string;
  lastName: string;
  /** Nombre completo derivado por el backend (firstName + lastName). */
  name: string;
  email: string;
  avatarUrl?: string;
  studentCode?: string;
  semester?: number;
  shift?: 'day' | 'night';
  status: UserStatus;
  roles: Role[];
  isSuperadmin: boolean;
  /**
   * Semillero del que esta cuenta es tutora, si tiene el rol de Docente Tutor.
   * Un profesor tutora a lo sumo un semillero (ver docs/API_CONTRACT.md §9,
   * columna users.tutored_seedbed_id). null/undefined = no tutora ninguno.
   */
  tutoredSeedbedId?: string | null;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  studentCode?: string;
  /** null = sin semestre. */
  semester?: number | null;
  password?: string;
  roleIds: string[];
  status: UserStatus;
}

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, 'password'>>;

export interface CreateRolePayload {
  name: string;
  description: string;
  permissions: PermissionKey[];
}

export type UpdateRolePayload = Partial<CreateRolePayload>;

export interface UserFilters {
  status?: UserStatus | 'all';
  roleId?: string | 'all';
}
