import type { Role, UserStatus } from './security.types';

/**
 * Los roles ya no son una unión literal: se crean desde el módulo de Seguridad
 * y llegan desde el backend. Se conserva el alias por compatibilidad de lectura.
 */
export type UserRole = string;

/** Cargo activo en el periodo vigente del CEIS, emparejado por correo en el backend. */
export interface CeisMembership {
  kind: 'board' | 'representative';
  /** Cargo en la junta o "Representante de N° semestre…". */
  title: string;
  photo?: string;
  period: { name: string; startDate: string; endDate: string | null };
}

export interface User {
  id: string;
  /** Cuenta creada con el código estudiantil como clave: debe cambiarla al entrar. */
  mustChangePassword?: boolean;
  username?: string;
  firstName: string;
  lastName: string;
  /** Nombre completo derivado por el backend. */
  name: string;
  email: string;
  studentCode?: string;
  semester?: number;
  phone?: string;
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
  ceisMembership?: CeisMembership | null;
  createdAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

/** PATCH /auth/me: lo que cada persona puede corregir de su cuenta. */
export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  phone: string;
  semester: number | null;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  studentCode: string;
  semester: number;
  password: string;
}

/** POST /auth/register: la cuenta queda pendiente hasta confirmar el correo (no abre sesión). */
export interface RegisterResponse {
  message: string;
  email: string;
}

/** Los tokens viajan en cookies HttpOnly, no en el cuerpo. */
export interface AuthResponse {
  user: User;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}
