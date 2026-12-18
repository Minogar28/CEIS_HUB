import { getCurriculum, listCurricula } from '@/services/curriculum.service';
import type { Subject } from '@/types/curriculum.types';

/**
 * Tope de registros por mes del calendario (el máximo que acepta la API). Noticias y eventos
 * se paginan y se buscan en el servidor; el calendario solo pide el periodo visible.
 */
export const PUBLIC_PAGE_SIZE = 100;

/** Asignatura junto al pensum al que pertenece: dos versiones pueden compartir código. */
export type CatalogSubject = Subject & { curriculumCode: string; curriculumName: string };

/** Asignaturas de todos los pensums vigentes, del más reciente al más antiguo. */
export async function loadCurrentSubjects(): Promise<CatalogSubject[]> {
  const current = (await listCurricula({ current: true })).sort((a, b) => b.year - a.year);
  const details = await Promise.all(current.map((c) => getCurriculum(c.id)));
  return details.flatMap((c) => (c.subjects ?? []).map((s) => ({ ...s, curriculumCode: c.code, curriculumName: c.name })));
}
