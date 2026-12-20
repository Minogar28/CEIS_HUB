import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  RegisterResponse,
  ResetPasswordPayload,
  UpdateProfilePayload,
  User,
} from '@/types/auth.types';
import { request, upload } from './http';
import { USER_STORAGE_KEY } from './session';

const cacheUser = (user: User): User => {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* sin persistencia: se volverá a pedir al recargar */
  }
  return user;
};

/** POST /api/auth/login — la sesión queda en cookies HttpOnly. */
export async function loginUser(credentials: LoginCredentials): Promise<User> {
  const { user } = await request<AuthResponse>({ method: 'POST', url: '/auth/login', data: credentials });
  return cacheUser(user);
}

/** POST /api/auth/register — crea la cuenta y envía el enlace para confirmar el correo (no abre sesión). */
export function registerUser(data: RegisterData): Promise<RegisterResponse> {
  return request<RegisterResponse>({ method: 'POST', url: '/auth/register', data });
}

/** POST /api/auth/verify-email — confirma el correo con el token del enlace y la clave; abre la sesión. */
export async function verifyEmail(payload: { token: string; password: string }): Promise<User> {
  const { user } = await request<AuthResponse>({ method: 'POST', url: '/auth/verify-email', data: payload });
  return cacheUser(user);
}

/**
 * GET /api/auth/me — revalida la sesión y devuelve los permisos vigentes.
 * Se llama al arrancar la app: los permisos cacheados pueden estar obsoletos.
 */
export async function fetchCurrentUser(): Promise<User> {
  return cacheUser(await request<User>({ method: 'GET', url: '/auth/me' }));
}

/** PATCH /api/auth/me */
export async function updateProfile(payload: UpdateProfilePayload): Promise<User> {
  return cacheUser(await request<User>({ method: 'PATCH', url: '/auth/me', data: payload }));
}

/** POST /api/auth/me/password — cierra las demás sesiones; esta sigue abierta. */
export function changePassword(payload: { currentPassword: string; password: string }): Promise<void> {
  return request<void>({ method: 'POST', url: '/auth/me/password', data: payload });
}

/** POST /api/auth/me/avatar — sube y asigna la foto en un paso. */
export async function uploadAvatar(file: File, onProgress?: (percent: number) => void): Promise<User> {
  const form = new FormData();
  form.append('file', file);
  return cacheUser(await upload<User>('/auth/me/avatar', form, onProgress));
}

/** DELETE /api/auth/me/avatar */
export async function removeAvatar(): Promise<User> {
  return cacheUser(await request<User>({ method: 'DELETE', url: '/auth/me/avatar' }));
}

/** POST /api/auth/forgot-password */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return request<{ message: string }>({ method: 'POST', url: '/auth/forgot-password', data: { email } });
}

/** POST /api/auth/reset-password */
export async function resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
  return request<{ message: string }>({ method: 'POST', url: '/auth/reset-password', data: payload });
}

/** POST /api/auth/logout — revoca la sesión en el servidor y borra sus cookies. */
export function logoutUser(): Promise<void> {
  clearStoredUser();
  return request<void>({ method: 'POST', url: '/auth/logout' });
}

export function clearStoredUser(): void {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem('ceis_token'); // versiones anteriores guardaban aquí el token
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
