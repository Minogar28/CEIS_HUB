/**
 * Sesión mock compartida entre handlers. CARPETA DESECHABLE (ver mockGate.ts).
 *
 * Extraído de auth.ts porque otros handlers (seedbeds.ts, para acotar
 * postulaciones a "mi propio semillero") también necesitan saber quién es
 * el usuario actual sin importar auth.ts entero.
 */
const SESSION_KEY = 'ceis_mock_session_user_id';

export function getSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionUserId(userId: string): void {
  try {
    localStorage.setItem(SESSION_KEY, userId);
  } catch {
    /* sin persistencia */
  }
}

export function clearSessionUserId(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* sin persistencia */
  }
}
