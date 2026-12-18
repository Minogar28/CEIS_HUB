/** Debe coincidir con MODULES de BACKEND/src/Services/Analytics. */
export type VisitModule = 'home' | 'news' | 'events' | 'calendar' | 'seedbeds' | 'curriculum' | 'about' | 'panel';

interface Counters {
  views: number;
  sessions: number;
}

export interface AnalyticsSummary {
  from: string;
  to: string;
  totals: Counters;
  /** Un punto por día del rango, incluidos los días en cero. */
  daily: (Counters & { date: string })[];
  modules: (Counters & { module: VisitModule })[];
  roles: (Counters & { role: string; label: string })[];
}
