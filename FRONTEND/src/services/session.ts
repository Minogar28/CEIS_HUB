import { API_URL } from '@/config/api';

/**
 * La sesión vive en cookies HttpOnly que pone el backend: el código del navegador
 * nunca ve los tokens. Aquí solo se cachea el usuario, para pintar la interfaz
 * sin esperar a GET /auth/me.
 */
export const USER_STORAGE_KEY = 'ceis_user';
/** Lo escucha AuthContext: el servidor ya no reconoce la sesión. */
export const SESSION_EXPIRED_EVENT = 'ceis:session-expired';

export type RenewalResult = 'renewed' | 'expired' | 'unavailable';

/** 401 aquí significa "credenciales incorrectas", no "sesión vencida". */
const CREDENTIAL_ROUTES = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/forgot-password', '/auth/reset-password', '/auth/verify-email'];
export const isCredentialRoute = (url: string): boolean => CREDENTIAL_ROUTES.includes(url);

let renewal: Promise<RenewalResult> | null = null;

/** POST /api/auth/refresh. Varias peticiones con 401 a la vez comparten una sola renovación. */
export function renewSession(): Promise<RenewalResult> {
  renewal ??= fetch(`${API_URL}/auth/refresh`, { method: 'POST', credentials: 'include' })
    .then((response): RenewalResult => {
      if (response.ok) return 'renewed';
      if (response.status !== 401) return 'unavailable';
      expireSession();
      return 'expired';
    })
    .catch((): RenewalResult => 'unavailable')
    .finally(() => {
      renewal = null;
    });
  return renewal;
}

export function expireSession(): void {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    /* sin persistencia */
  }
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}
