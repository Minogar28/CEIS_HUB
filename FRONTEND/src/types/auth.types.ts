import type { Role, UserStatus } from './security.types';

/**
 * Los roles ya no son una unión literal: se crean desde el módulo de Seguridad
 * y llegan desde el backend. Se conserva el alias por compatibilidad de lectura.
 */
export type UserRole = string;

export interface User {
  id: string;
  username?: string;
  firstName: string;
  lastName: string;
  /** Nombre completo derivado por el backend. */
  name: string;
  email: string;
  studentCode?: string;
  semester?: number;
  /** Roles asignados; un usuario puede tener más de uno. */
  roles: Role[];
  /**
   * Permisos efectivos ya resueltos por el backend (unión de los roles).
   * El cliente no vuelve a calcularlos.
   */
  permissions: string[];
  /** Atajo: ignora la lista de permisos y concede todo. */
  isSuperadmin: boolean;
  /** Semillero del que es tutor, si tiene seedbeds.manage_own. Ver security.types.ts. */
  tutoredSeedbedId?: string | null;
  status: UserStatus;
  avatarUrl?: string;
  createdAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  studentCode: string;
  semester: number;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}
