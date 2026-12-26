import { describe, expect, it } from 'vitest';
import { summarizeDashboard } from './dashboard';

describe('inicio del panel', () => {
  it('pone aparte lo que espera una acción', () => {
    const summary = summarizeDashboard({ applications: 2, contactMessages: 0, seedbeds: 4 });
    expect(summary.pending.map((item) => [item.key, item.count])).toEqual([['applications', 2]]);
    expect(summary.upToDate.map((item) => item.key)).toEqual(['contactMessages']);
    expect(summary.pending[0].action).toBe('Revisar postulaciones');
  });

  it('solo muestra lo que devuelve el backend, agrupado como el menú', () => {
    const summary = summarizeDashboard({ news: 5, events: 4, seedbeds: 4 });
    expect(summary.groups.map((group) => [group.section, group.items.map((item) => item.key)])).toEqual([
      ['Investigación', ['seedbeds']],
      ['Contenido', ['news', 'events']],
    ]);
    expect(summary.pending).toEqual([]);
  });

  it('sin contadores no hay nada que resumir', () => {
    expect(summarizeDashboard({}).isEmpty).toBe(true);
  });
});
