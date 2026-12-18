import { ROUTES } from '@/routes/routes';
import type { VisitModule } from '@/types/analytics.types';

const PREFIXES: [string, VisitModule][] = [
  ['/admin', 'panel'],
  [ROUTES.news, 'news'],
  [ROUTES.events, 'events'],
  [ROUTES.calendar, 'calendar'],
  [ROUTES.seedbeds, 'seedbeds'],
  [ROUTES.curriculum, 'curriculum'],
  [ROUTES.aboutCeis, 'about'],
  [ROUTES.contact, 'about'],
];

/** Módulo al que pertenece una ruta; null si no se mide (login, errores…). */
export function visitModuleOf(pathname: string): VisitModule | null {
  if (pathname === ROUTES.home) return 'home';
  return PREFIXES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))?.[1] ?? null;
}

const SESSION_KEY = 'ceis_visit';

/** Identificador aleatorio de la pestaña: no sale de una cuenta ni sobrevive a cerrarla. */
export function visitSession(): string {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) return saved;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return 'sin-almacenamiento';
  }
}
