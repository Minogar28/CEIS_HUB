/**
 * Tipos transversales del contrato con el backend.
 * Ver docs/API_CONTRACT.md para la especificación completa.
 */

/** Respuesta de cualquier endpoint que devuelva una colección paginada. */
export interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Query params estándar de todos los listados. */
export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

/** Forma de error que el backend debe devolver (status >= 400). */
export interface ApiErrorBody {
  message: string;
  /** Código estable para que el cliente reaccione sin parsear el mensaje. */
  code?: string;
  /** Errores por campo en validaciones: { email: "Ya está registrado" }. */
  fields?: Record<string, string>;
  /** Información estructurada extra, p. ej. { errors: ImportRowError[] } en importaciones. */
  details?: Record<string, unknown>;
}
