/** Catálogos editables desde el panel (BACKEND institucional.catalogos). */
export type CatalogType = 'research_lines' | 'curriculum_areas' | 'news_categories' | 'event_types' | 'document_categories';

export interface CatalogEntry {
  id: string;
  type: CatalogType;
  /** Clave estable (slug). Las áreas se guardan por clave; lo demás, por nombre. */
  key: string;
  name: string;
  /** Hex (#rrggbb). Lo usan las áreas en la malla y en las tarjetas. */
  color: string | null;
  order: number;
  /** Solo en el panel: registros que la usan. */
  uses?: number;
}

export type Catalogs = Record<CatalogType, CatalogEntry[]>;

export interface CatalogPayload {
  name?: string;
  color?: string | null;
  order?: number;
}

export const CATALOG_TYPES: { type: CatalogType; label: string; singular: string; hint: string; hasColor: boolean }[] = [
  { type: 'curriculum_areas', label: 'Áreas del pensum', singular: 'área', hint: 'Agrupan las asignaturas y colorean la malla curricular.', hasColor: true },
  { type: 'research_lines', label: 'Líneas de investigación', singular: 'línea', hint: 'Se eligen al crear un semillero y sirven de filtro en la página pública.', hasColor: false },
  { type: 'news_categories', label: 'Categorías de noticias', singular: 'categoría', hint: 'Clasifican las noticias y filtran el listado y el calendario.', hasColor: false },
  { type: 'event_types', label: 'Tipos de evento', singular: 'tipo', hint: 'Clasifican los eventos y filtran el listado y el calendario.', hasColor: false },
  { type: 'document_categories', label: 'Categorías de documentos', singular: 'categoría', hint: 'Opcionales al subir o editar un documento.', hasColor: false },
];
