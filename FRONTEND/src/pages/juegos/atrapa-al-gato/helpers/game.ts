/**
 * Lógica pura de "Atrapa al gato": sin React ni DOM, para poder probarla.
 * Las coordenadas van de 0 a 1 (`x` es el centro; `y`, la base del gato), así el juego es igual en cualquier pantalla.
 */

export type CatKind = 'normal' | 'navidad' | 'dorado' | 'trampa';

interface CatSpec {
  name: string;
  points: number;
  /** Probabilidad de aparición; lo que falta para 1 es del gato normal. */
  chance: number;
  /** Multiplicador de la velocidad de caída. */
  speed: number;
  sprites: readonly string[];
  effect: string;
}

export const CATS: Record<CatKind, CatSpec> = {
  normal: { name: 'Gato del CEIS', points: 10, chance: 0, speed: 1, sprites: ['/gato-caida.png', '/gato-topbar.png'], effect: '+10 puntos' },
  navidad: { name: 'Gato navideño', points: 25, chance: 0.1, speed: 1, sprites: ['/gato-caida-navidad.png'], effect: '+25 puntos' },
  dorado: { name: 'Gato de la fortuna', points: 50, chance: 0.04, speed: 1.25, sprites: ['/gato-dorado.png'], effect: '+50 puntos y una vida' },
  trampa: { name: 'Gato trampa', points: 0, chance: 0.18, speed: 1, sprites: ['/gato-trampa.png'], effect: 'Quita una vida: déjalo caer' },
};

export const MAX_LIVES = 3;
/** Dos cayendo y dos terminando su animación: los elementos se reutilizan. */
export const POOL_SIZE = 4;
export const POINTS_PER_LEVEL = 50;
/** Altura del suelo de la plaza. */
export const FLOOR = 0.97;

const BASE_SPEED = 0.34; // alturas de pantalla por segundo
const MAX_SPEED_FACTOR = 3;
const EXIT_SECONDS = 0.28;
const FIRST_SPAWN = 0.4;
/** Con dos gatos a la vez, cuánto debe haber bajado el primero para soltar el segundo. */
const STAGGER = 0.45;

export type CatPhase = 'libre' | 'cae' | 'atrapado' | 'escapado';

export interface FallingCat {
  phase: CatPhase;
  kind: CatKind;
  sprite: string;
  x: number;
  y: number;
  /** Segundos que le quedan a la animación de salida. */
  exit: number;
}

export interface World {
  score: number;
  lives: number;
  cats: FallingCat[];
  /** Segundos para poder soltar el siguiente gato. */
  spawnIn: number;
}

/** Medidas del área, también normalizadas. */
export interface Layout {
  catHalfWidth: number;
  basketHalfWidth: number;
  basketTop: number;
}

export interface GameEvent {
  type: 'atrapado' | 'trampa' | 'escapado';
  kind: CatKind;
  points: number;
}

export const createWorld = (): World => ({
  score: 0,
  lives: MAX_LIVES,
  spawnIn: FIRST_SPAWN,
  cats: Array.from({ length: POOL_SIZE }, () => ({ phase: 'libre', kind: 'normal', sprite: CATS.normal.sprites[0], x: 0.5, y: 0, exit: 0 })),
});

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const levelOf = (score: number) => Math.floor(score / POINTS_PER_LEVEL);

/** Cada 50 puntos cae un 10 % más rápido, con un tope para que siga siendo jugable. */
export const speedFor = (score: number) => BASE_SPEED * Math.min(MAX_SPEED_FACTOR, 1.1 ** levelOf(score));

export const maxFalling = (score: number) => (levelOf(score) >= 1 ? 2 : 1);

/** `roll` entre 0 y 1. */
export const pickKind = (roll: number): CatKind => {
  let limit = 0;
  for (const kind of ['trampa', 'navidad', 'dorado'] as const) {
    limit += CATS[kind].chance;
    if (roll < limit) return kind;
  }
  return 'normal';
};

/** Posición de salida sin que se corte en los bordes y apartada del gato que ya cae, para poder elegir uno u otro. */
export const spawnX = (roll: number, layout: Layout, other?: number) => {
  const min = layout.catHalfWidth;
  const max = 1 - layout.catHalfWidth;
  const x = min + roll * (max - min);
  const gap = layout.basketHalfWidth * 2.2;
  if (other === undefined || Math.abs(x - other) >= gap) return x;
  return clamp(other > 0.5 ? other - gap : other + gap, min, max);
};

/** Atrapado: en este cuadro cruzó el borde de la canasta y su centro está dentro de ella. */
export const isCaught = (previousY: number, y: number, x: number, basketX: number, layout: Layout) =>
  previousY < layout.basketTop && y >= layout.basketTop && Math.abs(x - basketX) <= layout.basketHalfWidth;

const spawn = (world: World, layout: Layout, random: () => number) => {
  const falling = world.cats.filter((c) => c.phase === 'cae');
  const slot = world.cats.find((c) => c.phase === 'libre');
  if (!slot || world.spawnIn > 0 || falling.length >= maxFalling(world.score) || falling.some((c) => c.y < STAGGER)) return;
  slot.kind = pickKind(random());
  const { sprites } = CATS[slot.kind];
  slot.sprite = sprites[Math.floor(random() * sprites.length)];
  slot.x = spawnX(random(), layout, falling[0]?.x);
  slot.y = 0;
  slot.phase = 'cae';
};

const leave = (cat: FallingCat, phase: 'atrapado' | 'escapado') => {
  cat.phase = phase;
  cat.exit = EXIT_SECONDS;
};

/**
 * Avanza el juego `dt` segundos. Modifica `world` (corre 60 veces por segundo: así no crea objetos)
 * y devuelve lo que pasó en este cuadro.
 */
export const step = (world: World, dt: number, basketX: number, layout: Layout, random: () => number = Math.random): GameEvent[] => {
  const events: GameEvent[] = [];
  const speed = speedFor(world.score);
  world.spawnIn -= dt;

  for (const cat of world.cats) {
    if (cat.phase === 'libre') continue;
    if (cat.phase !== 'cae') {
      if (cat.phase === 'atrapado') cat.x = basketX;
      cat.exit -= dt;
      if (cat.exit <= 0) cat.phase = 'libre';
      continue;
    }

    const previousY = cat.y;
    cat.y += speed * CATS[cat.kind].speed * dt;
    if (isCaught(previousY, cat.y, cat.x, basketX, layout)) {
      leave(cat, 'atrapado');
      if (cat.kind === 'trampa') {
        world.lives -= 1;
        events.push({ type: 'trampa', kind: cat.kind, points: 0 });
      } else {
        const { points } = CATS[cat.kind];
        world.score += points;
        if (cat.kind === 'dorado') world.lives = Math.min(MAX_LIVES, world.lives + 1);
        events.push({ type: 'atrapado', kind: cat.kind, points });
      }
    } else if (cat.y >= FLOOR) {
      cat.y = FLOOR;
      leave(cat, 'escapado');
      // Dejar caer al gato trampa es lo correcto: no cuesta nada
      if (cat.kind !== 'trampa') {
        world.lives -= 1;
        events.push({ type: 'escapado', kind: cat.kind, points: 0 });
      }
    }
    if (world.lives <= 0) return events;
  }

  spawn(world, layout, random);
  return events;
};

// ─── Récord ─────────────────────────────────────────────────────────────────

export const RECORD_KEY = 'ceis-catch-cat-highscore';
export const MAX_NAME = 20;

export interface GameRecord {
  score: number;
  name: string;
}

export type RecordResult = 'nuevo' | 'superado' | 'igual' | 'no-superado';

/** Lee lo guardado en el navegador; si falta o está dañado, no hay récord. */
export const parseRecord = (raw: string | null): GameRecord | null => {
  try {
    const value: unknown = JSON.parse(raw ?? 'null');
    if (typeof value !== 'object' || value === null || !('score' in value)) return null;
    const { score } = value;
    if (typeof score !== 'number' || !Number.isFinite(score) || score <= 0) return null;
    const name = 'name' in value && typeof value.name === 'string' ? value.name.slice(0, MAX_NAME) : '';
    return { score, name };
  } catch {
    return null;
  }
};

export const compareRecord = (score: number, record: GameRecord | null): RecordResult => {
  if (!record) return score > 0 ? 'nuevo' : 'no-superado';
  if (score > record.score) return 'superado';
  return score === record.score ? 'igual' : 'no-superado';
};
