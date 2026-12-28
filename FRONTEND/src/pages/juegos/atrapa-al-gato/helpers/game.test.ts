import { describe, expect, it } from 'vitest';
import { CATS, FLOOR, MAX_LIVES, compareRecord, createWorld, isCaught, maxFalling, parseRecord, pickKind, spawnX, speedFor, step, type CatKind, type Layout, type World } from './game';

const layout: Layout = { catHalfWidth: 0.05, basketHalfWidth: 0.1, basketTop: 0.8 };

/** Mundo con un gato a punto de tocar la canasta. */
const about = (kind: CatKind, y = 0.799, lives = MAX_LIVES): World => {
  const world = createWorld();
  world.lives = lives;
  world.spawnIn = 99;
  Object.assign(world.cats[0], { phase: 'cae', kind, x: 0.5, y });
  return world;
};

describe('aparición', () => {
  it('reparte los tipos según su probabilidad', () => {
    const counts: Record<CatKind, number> = { normal: 0, navidad: 0, dorado: 0, trampa: 0 };
    for (let i = 0; i < 1000; i++) counts[pickKind(i / 1000)]++;
    expect(counts.navidad).toBeCloseTo(100, -1);
    expect(counts.trampa).toBeCloseTo(180, -1);
    expect(counts.dorado).toBeCloseTo(40, -1);
  });

  it('nace dentro del área y apartado del que ya cae', () => {
    for (const roll of [0, 0.3, 0.5, 0.7, 1]) {
      expect(spawnX(roll, layout)).toBeGreaterThanOrEqual(0.05);
      expect(spawnX(roll, layout)).toBeLessThanOrEqual(0.95);
      for (const other of [0.05, 0.5, 0.95]) expect(Math.abs(spawnX(roll, layout, other) - other)).toBeGreaterThan(layout.basketHalfWidth * 2);
    }
  });

  it('suelta uno al principio y hasta dos desde los 50 puntos, reutilizando los elementos', () => {
    for (const [score, expected] of [[0, 1], [50, 2]]) {
      const world = createWorld();
      world.score = score;
      const pool = [...world.cats];
      let most = 0;
      for (let i = 0; i < 400; i++) {
        world.lives = MAX_LIVES;
        step(world, 1 / 60, -5, layout, () => 0.9);
        most = Math.max(most, world.cats.filter((c) => c.phase === 'cae').length);
      }
      expect(most).toBe(expected);
      expect(world.cats.every((c, i) => c === pool[i])).toBe(true);
    }
  });
});

describe('dificultad', () => {
  it('sube un 10 % cada 50 puntos y tiene tope', () => {
    expect(speedFor(49)).toBe(speedFor(0));
    expect(speedFor(50) / speedFor(0)).toBeCloseTo(1.1);
    expect(speedFor(100) / speedFor(0)).toBeCloseTo(1.21);
    expect(speedFor(1e6) / speedFor(0)).toBeCloseTo(3);
    expect([maxFalling(49), maxFalling(50)]).toEqual([1, 2]);
  });
});

describe('colisiones', () => {
  it('solo atrapa al cruzar el borde y dentro de la canasta', () => {
    expect(isCaught(0.79, 0.81, 0.6, 0.5, layout)).toBe(true);
    expect(isCaught(0.79, 0.81, 0.61, 0.5, layout)).toBe(false);
    expect(isCaught(0.7, 0.79, 0.5, 0.5, layout)).toBe(false);
    // Ya pasó de largo: arrimar la canasta no lo rescata
    expect(isCaught(0.81, 0.82, 0.5, 0.5, layout)).toBe(false);
  });
});

describe('puntos y vidas', () => {
  it('cada gato suma lo suyo', () => {
    for (const kind of ['normal', 'navidad', 'dorado'] as const) {
      const world = about(kind);
      expect(step(world, 0.02, 0.5, layout)).toEqual([{ type: 'atrapado', kind, points: CATS[kind].points }]);
      expect(world).toMatchObject({ score: CATS[kind].points, lives: MAX_LIVES });
    }
  });

  it('el dorado devuelve una vida sin pasar del máximo', () => {
    const world = about('dorado', 0.799, 1);
    step(world, 0.02, 0.5, layout);
    expect(world.lives).toBe(2);
  });

  it('la trampa quita una vida al atraparla y ninguna al dejarla caer', () => {
    const caught = about('trampa');
    expect(step(caught, 0.02, 0.5, layout)[0].type).toBe('trampa');
    expect(caught).toMatchObject({ score: 0, lives: 2 });
    const dodged = about('trampa', FLOOR - 0.001);
    expect(step(dodged, 0.02, 0, layout)).toEqual([]);
    expect(dodged.lives).toBe(3);
  });

  it('el que llega al suelo se escapa y cuesta una vida', () => {
    const world = about('normal', FLOOR - 0.001, 1);
    expect(step(world, 0.02, 0, layout)[0].type).toBe('escapado');
    expect(world.lives).toBe(0);
  });
});

describe('récord', () => {
  it('ignora lo que falte o esté dañado', () => {
    for (const raw of [null, '', '{', '12', '{"score":"9"}', '{"score":-1}']) expect(parseRecord(raw)).toBeNull();
    expect(parseRecord('{"score":120,"name":"Ana"}')).toEqual({ score: 120, name: 'Ana' });
    expect(parseRecord('{"score":120}')).toEqual({ score: 120, name: '' });
  });

  it('compara el puntaje final', () => {
    const record = { score: 100, name: '' };
    expect(compareRecord(30, null)).toBe('nuevo');
    expect(compareRecord(0, null)).toBe('no-superado');
    expect(compareRecord(110, record)).toBe('superado');
    expect(compareRecord(100, record)).toBe('igual');
    expect(compareRecord(90, record)).toBe('no-superado');
  });
});
