import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  ResetPasswordPayload,
  User,
} from '@/types/auth.types';
import { request, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './http';

function persistSession(response: AuthResponse): AuthResponse {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
  } catch {
    /* sin persistencia: la sesión dura lo que la pestaña */
  }
  return response;
}

/** POST /api/auth/login */
export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await request<AuthResponse>({ method: 'POST', url: '/auth/login', data: credentials });
  return persistSession(response);
}

/** POST /api/auth/register */
export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  const response = await request<AuthResponse>({ method: 'POST', url: '/auth/register', data });
  return persistSession(response);
}

/**
 * GET /api/auth/me — revalida el token guardado y devuelve los permisos vigentes.
 * Se llama al arrancar la app: los permisos guardados en localStorage pueden estar obsoletos.
 */
export async function fetchCurrentUser(): Promise<User> {
  const user = await request<User>({ method: 'GET', url: '/auth/me' });
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* sin persistencia */
  }
  return user;
}

/** POST /api/auth/forgot-password */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return request<{ message: string }>({ method: 'POST', url: '/auth/forgot-password', data: { email } });
}

/** POST /api/auth/reset-password */
export async function resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
  return request<{ message: string }>({ method: 'POST', url: '/auth/reset-password', data: payload });
}

export function logoutUser(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    /* sin persistencia */
  }
}

/** Usuario cacheado, solo para pintar la UI antes de que responda /auth/me. */
export function getStoredUser(): User | null {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as User) : null;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}
