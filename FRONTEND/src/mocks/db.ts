/**
 * Store mock persistente sobre localStorage.
 *
 * CARPETA DESECHABLE: existe solo mientras el backend no esté disponible.
 * Ver src/services/mockGate.ts para las instrucciones de retiro.
 */
import type { ListParams, Paginated } from '@/types/api.types';
import { ApiError } from '@/helpers/apiError';

const PREFIX = 'ceis_mock_';

/** Latencia simulada para que los estados de carga de la UI sean visibles y se prueben. */
export function delay(ms = 320): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mockId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export interface WithId {
  id: string;
}

export interface MockCollection<T extends WithId> {
  all(): T[];
  find(id: string): T | undefined;
  /** Lanza ApiError 404 si no existe. */
  findOrFail(id: string): T;
  insert(item: T): T;
  update(id: string, patch: Partial<T>): T;
  remove(id: string): void;
  replaceAll(items: T[]): void;
  /** Vuelve a los datos de la semilla. */
  reset(): void;
}

export function collection<T extends WithId>(name: string, seed: () => T[]): MockCollection<T> {
  const key = PREFIX + name;

  const read = (): T[] => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T[];
    } catch {
      /* JSON corrupto o storage bloqueado: se resiembra */
    }
    const seeded = seed();
    write(seeded);
    return seeded;
  };

  const write = (items: T[]): void => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      /* Sin persistencia: los cambios duran lo que la pestaña */
    }
  };

  return {
    all: read,
    find: (id) => read().find((item) => item.id === id),
    findOrFail(id) {
      const found = this.find(id);
      if (!found) throw new ApiError('El recurso solicitado no existe.', 404, 'NOT_FOUND');
      return found;
    },
    insert(item) {
      const items = read();
      items.unshift(item);
      write(items);
      return item;
    },
    update(id, patch) {
      const items = read();
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError('El recurso solicitado no existe.', 404, 'NOT_FOUND');
      items[index] = { ...items[index], ...patch, id };
      write(items);
      return items[index];
    },
    remove(id) {
      const items = read();
      const next = items.filter((item) => item.id !== id);
      if (next.length === items.length) {
        throw new ApiError('El recurso solicitado no existe.', 404, 'NOT_FOUND');
      }
      write(next);
    },
    replaceAll: write,
    reset() {
      write(seed());
    },
  };
}

/**
 * Emula el filtrado, ordenamiento y paginación que hará el backend en SQL.
 * `searchFields` son las propiedades sobre las que aplica `search`.
 */
export function paginate<T extends WithId>(
  items: T[],
  params: ListParams = {},
  searchFields: (keyof T)[] = []
): Paginated<T> {
  const { page = 1, limit = 10, search, sortBy, sortDir = 'asc' } = params;

  let result = [...items];

  if (search && searchFields.length) {
    const needle = search.toLowerCase().trim();
    result = result.filter((item) =>
      searchFields.some((field) => String(item[field] ?? '').toLowerCase().includes(needle))
    );
  }

  if (sortBy) {
    result.sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortBy];
      const bv = (b as Record<string, unknown>)[sortBy];
      if (av === bv) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv), 'es', { sensitivity: 'base' });
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    data: result.slice(start, start + limit),
    page,
    limit,
    total,
    totalPages,
  };
}

/** Borra todos los datos mock (usado por la pantalla de Configuración). */
export function resetAllMockData(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* storage bloqueado */
  }
}
