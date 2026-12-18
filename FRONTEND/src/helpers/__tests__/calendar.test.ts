import { describe, expect, it } from 'vitest';
import { addDays, groupByDay, instantToDay, moveAnchor, startOfWeek, visibleDays, type CalendarItem } from '../calendar';

describe('calendario', () => {
  it('el mes se pinta en semanas completas de lunes a domingo', () => {
    const days = visibleDays('2026-02-10', 'month');
    expect(days[0]).toBe('2026-01-26');
    expect(days.at(-1)).toBe('2026-03-01');
    expect(days.length % 7).toBe(0);
  });

  it('la semana empieza el lunes también en domingo', () => {
    expect(startOfWeek('2026-03-01')).toBe('2026-02-23');
    expect(visibleDays('2026-03-01', 'week')).toHaveLength(7);
  });

  it('avanzar desde el 31 no se salta un mes corto', () => {
    expect(moveAnchor('2026-01-31', 'month', 1)).toBe('2026-02-01');
    expect(moveAnchor('2026-01-15', 'month', -1)).toBe('2025-12-01');
    expect(moveAnchor('2026-01-31', 'week', 1)).toBe('2026-02-07');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('un evento de varios días aparece en cada día, antes que las noticias', () => {
    const items: CalendarItem[] = [
      { id: 'n', kind: 'news', title: 'Noticia', start: '2026-02-11', end: '2026-02-11' },
      { id: 'e', kind: 'event', title: 'Evento', start: '2026-02-10', end: '2026-02-12' },
    ];
    const byDay = groupByDay(items, visibleDays('2026-02-10', 'month'));
    expect(byDay.get('2026-02-09')).toEqual([]);
    expect(byDay.get('2026-02-11')?.map((i) => i.id)).toEqual(['e', 'n']);
    expect(byDay.get('2026-02-12')?.map((i) => i.id)).toEqual(['e']);
  });

  it('una noticia publicada de noche pertenece al día de Colombia', () => {
    expect(instantToDay('2026-02-01T03:00:00.000Z')).toBe('2026-01-31');
  });
});
