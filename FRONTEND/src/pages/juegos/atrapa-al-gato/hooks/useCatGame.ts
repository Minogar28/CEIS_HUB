import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CATS,
  MAX_LIVES,
  MAX_NAME,
  POOL_SIZE,
  RECORD_KEY,
  clamp,
  compareRecord,
  createWorld,
  parseRecord,
  step,
  type GameEvent,
  type GameRecord,
  type Layout,
  type RecordResult,
} from '../helpers/game';

export type GamePhase = 'inicio' | 'jugando' | 'pausa' | 'fin';

export interface Popup {
  id: number;
  text: string;
  tone: 'bien' | 'mal';
  /** Porcentaje del ancho del área. */
  left: number;
}

/** Medidas en píxeles del área y de lo que se mueve en ella. */
interface Box {
  width: number;
  height: number;
  cat: number;
  basketWidth: number;
  basketTop: number;
}

const KEYBOARD_SPEED = 1.15; // anchos de pantalla por segundo
const REDUCED_SPEED = 0.6;
const MAX_FRAME = 0.05; // un tirón del navegador no debe hacer saltar a los gatos
const KEYS: Record<string, -1 | 1> = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const readRecord = () => {
  try {
    return parseRecord(localStorage.getItem(RECORD_KEY));
  } catch {
    return null;
  }
};

const writeRecord = (record: GameRecord) => {
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify(record));
  } catch {
    /* sin persistencia */
  }
};

const measure = (area: HTMLElement): Box => {
  const { clientWidth: width, clientHeight: height } = area;
  const basketWidth = clamp(width * 0.16, 96, 144);
  // El dibujo de la canasta es de 96×52 y su borde está a 11 px del tope
  const basketHeight = (basketWidth * 52) / 96;
  return { width, height, cat: clamp(height * 0.17, 60, 88), basketWidth, basketTop: height * 0.98 - basketHeight };
};

const layoutOf = (box: Box): Layout => ({
  catHalfWidth: box.cat / 2 / box.width,
  basketHalfWidth: box.basketWidth / 2 / box.width,
  basketTop: (box.basketTop + (box.basketWidth * 14) / 96) / box.height,
});

const describe = (event: GameEvent): Pick<Popup, 'text' | 'tone'> => {
  if (event.type === 'atrapado') return { text: event.kind === 'dorado' ? `+${event.points} ♥` : `+${event.points}`, tone: 'bien' };
  return { text: event.type === 'trampa' ? '¡Trampa! −1 ♥' : '−1 ♥', tone: 'mal' };
};

/**
 * Bucle del juego. Lo que cambia en cada cuadro vive en refs y se escribe directo en el DOM;
 * React solo se entera de lo que pasa de vez en cuando (puntos, vidas, pantallas).
 */
export function useCatGame() {
  const [phase, setPhase] = useState<GamePhase>('inicio');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [record, setRecord] = useState<GameRecord | null>(readRecord);
  const [result, setResult] = useState<RecordResult>('no-superado');
  const [popups, setPopups] = useState<Popup[]>([]);

  const areaRef = useRef<HTMLDivElement>(null);
  const basketBackRef = useRef<HTMLDivElement>(null);
  const basketFrontRef = useRef<HTMLDivElement>(null);
  const catRefs = useRef<(HTMLDivElement | null)[]>(Array.from({ length: POOL_SIZE }, () => null));

  const world = useRef(createWorld());
  const basketX = useRef(0.5);
  const popupId = useRef(0);
  /** Pausa puesta por cambiar de pestaña: al volver sigue sola. */
  const autoPaused = useRef(false);

  const start = useCallback(() => {
    world.current = createWorld();
    basketX.current = 0.5;
    setScore(0);
    setLives(MAX_LIVES);
    setPopups([]);
    setPhase('jugando');
    areaRef.current?.focus({ preventScroll: true });
  }, []);

  const pause = useCallback(() => {
    autoPaused.current = false;
    setPhase((p) => (p === 'jugando' ? 'pausa' : p));
  }, []);

  const resume = useCallback(() => {
    setPhase((p) => (p === 'pausa' ? 'jugando' : p));
    areaRef.current?.focus({ preventScroll: true });
  }, []);

  const saveName = useCallback((name: string) => {
    const saved = readRecord();
    if (!saved) return;
    const next = { ...saved, name: name.trim().slice(0, MAX_NAME) };
    writeRecord(next);
    setRecord(next);
  }, []);

  const removePopup = useCallback((id: number) => setPopups((list) => list.filter((p) => p.id !== id)), []);

  // Los dibujos se piden antes de jugar para que el primero no caiga invisible
  useEffect(() => {
    for (const src of Object.values(CATS).flatMap((c) => c.sprites)) new Image().src = src;
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        setPhase((p) => {
          if (p !== 'jugando') return p;
          autoPaused.current = true;
          return 'pausa';
        });
      } else if (autoPaused.current) {
        autoPaused.current = false;
        setPhase((p) => (p === 'pausa' ? 'jugando' : p));
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    let box = measure(area);
    let layout = layoutOf(box);

    const moveBasket = (x: number) => {
      const half = layout.basketHalfWidth;
      basketX.current = clamp(x, half, 1 - half);
    };

    const draw = () => {
      const left = basketX.current * box.width - box.basketWidth / 2;
      for (const el of [basketBackRef.current, basketFrontRef.current]) {
        if (el) el.style.transform = `translate3d(${left}px, ${box.basketTop}px, 0)`;
      }
      world.current.cats.forEach((cat, i) => {
        const el = catRefs.current[i];
        if (!el) return;
        if (el.dataset.fase !== cat.phase) {
          el.dataset.fase = cat.phase;
          if (cat.phase === 'cae') el.style.backgroundImage = `url(${cat.sprite})`;
          (el.parentElement as HTMLElement).hidden = cat.phase === 'libre';
        }
        if (cat.phase === 'libre') return;
        (el.parentElement as HTMLElement).style.transform =
          `translate3d(${cat.x * box.width - box.cat / 2}px, ${cat.y * box.height - box.cat}px, 0)`;
      });
    };

    const resize = () => {
      box = measure(area);
      layout = layoutOf(box);
      area.style.setProperty('--gato', `${box.cat}px`);
      area.style.setProperty('--canasta', `${box.basketWidth}px`);
      moveBasket(basketX.current);
      draw();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(area);
    if (phase !== 'jugando') return () => observer.disconnect();

    const speed = prefersReducedMotion() ? REDUCED_SPEED : 1;
    const pressed = new Set<string>();
    let bounce = 0;
    let previous: number | null = null;
    let frame = 0;

    /** Rebote de la canasta o sacudida: la transición está en juego.css. */
    const react = (event: GameEvent) => {
      const front = basketFrontRef.current;
      if (!front) return;
      front.dataset.golpe = event.type;
      window.clearTimeout(bounce);
      bounce = window.setTimeout(() => delete front.dataset.golpe, 120);
    };

    const finish = () => {
      const final = world.current.score;
      const current = readRecord();
      const outcome = compareRecord(final, current);
      if (outcome === 'nuevo' || outcome === 'superado') {
        const next = { score: final, name: current?.name ?? '' };
        writeRecord(next);
        setRecord(next);
      }
      setResult(outcome);
      setPhase('fin');
    };

    const loop = (now: number) => {
      const dt = Math.min(MAX_FRAME, (now - (previous ?? now)) / 1000);
      previous = now;
      const direction = [...pressed].reduce((sum, key) => sum + KEYS[key], 0);
      if (direction) moveBasket(basketX.current + Math.sign(direction) * KEYBOARD_SPEED * dt);

      const events = step(world.current, dt * speed, basketX.current, layout);
      draw();
      if (events.length) {
        const { score: points, lives: left } = world.current;
        setScore(points);
        setLives(left);
        const fresh = events.map((event) => ({ id: ++popupId.current, left: basketX.current * 100, ...describe(event) }));
        setPopups((list) => [...list, ...fresh].slice(-4));
        react(events[events.length - 1]);
        if (left <= 0) return finish();
      }
      frame = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      // El mouse manda aunque se salga del área; el dedo, solo si empezó dentro (fuera desplaza la página)
      if (e.pointerType !== 'mouse' && !area.contains(e.target as Node)) return;
      const rect = area.getBoundingClientRect();
      moveBasket((e.clientX - rect.left) / rect.width);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || target.matches('input, textarea, select')) return;
      if (e.key in KEYS) {
        e.preventDefault();
        pressed.add(e.key);
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        pause();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => pressed.delete(e.key);
    const onBlur = () => pressed.clear();

    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(bounce);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [phase, pause]);

  return { phase, score, lives, record, result, popups, areaRef, basketBackRef, basketFrontRef, catRefs, start, pause, resume, saveName, removePopup };
}
