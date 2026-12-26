import { describe, expect, it } from 'vitest';
import type { GuideSubject } from '@/types/studyGuide.types';
import { parseGrade, simulateSubject, summarize } from './grades';

const subject = (code: string, credits = 3): GuideSubject => ({ id: code, code, name: code, semester: 1, credits, resources: [] });

describe('simulador de notas', () => {
  it('acepta coma decimal y lleva la nota a la escala 1–5', () => {
    expect(parseGrade('3,5')).toBe(3.5);
    expect(parseGrade('7')).toBe(5);
    expect(parseGrade('0')).toBe(1);
    expect(parseGrade('')).toBeUndefined();
    expect(parseGrade('abc')).toBeUndefined();
  });

  it('sin los cortes 1 y 2 no calcula nada', () => {
    expect(simulateSubject(subject('A'), { c1: 3 }, 3.5).status).toBe('pendiente');
  });

  it('con dos cortes dice cuánto falta en el tercero', () => {
    const sim = simulateSubject(subject('A'), { c1: 3, c2: 3.5 }, 3.5);
    expect(sim.needed).toBe(3.88); // (3,5 − 1,95) / 0,4
    expect(sim.status).toBe('alcanzable');
    expect(simulateSubject(subject('A'), { c1: 2, c2: 3 }, 3.5).status).toBe('exigente'); // necesita 5,0
    expect(simulateSubject(subject('A'), { c1: 1, c2: 1 }, 3.5).status).toBe('imposible');
    const secured = simulateSubject(subject('A'), { c1: 5, c2: 5 }, 3);
    expect(secured.status).toBe('asegurada');
    expect(secured.needed).toBe(1);
  });

  it('con los tres cortes calcula la definitiva', () => {
    const sim = simulateSubject(subject('A'), { c1: 3, c2: 3.5, c3: 4 }, 3.5);
    expect(sim.final).toBe(3.55);
    expect(sim.needed).toBeNull();
    expect(sim.status).toBe('cumplida');
    expect(simulateSubject(subject('A'), { c1: 3, c2: 3, c3: 3.2 }, 3.5).status).toBe('bajo-meta');
    expect(simulateSubject(subject('A'), { c1: 2, c2: 2, c3: 2 }, 3.5).status).toBe('reprobada');
  });

  it('resume promedios: el actual y el de definitivas por créditos', () => {
    const sims = [
      simulateSubject(subject('A', 4), { c1: 4, c2: 4, c3: 4 }, 3.5), // definitiva 4
      simulateSubject(subject('B', 2), { c1: 3, c2: 3, c3: 3 }, 3.5), // definitiva 3
      simulateSubject(subject('C'), { c1: 2, c2: 3 }, 3.5), // va en 2,5
      simulateSubject(subject('D'), undefined, 3.5),
    ];
    const s = summarize(sims);
    expect(s).toMatchObject({ total: 4, withData: 3, finished: 2, averageSoFar: 3.17, weightedFinal: 3.67 });
    expect(s.counts.pendiente).toBe(1);
  });
});
