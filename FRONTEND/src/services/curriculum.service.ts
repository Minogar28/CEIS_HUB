import { request, requestBlob, saveBlob, upload } from './http';
import type {
  Curriculum,
  CurriculumPayload,
  ImportMode,
  ImportResult,
  SubjectPayload,
} from '@/types/curriculum.types';

/** GET /api/curricula — público; vigentes primero. */
export function listCurricula(params: { current?: boolean } = {}): Promise<Curriculum[]> {
  return request<Curriculum[]>({ url: '/curricula', params });
}

/** GET /api/curricula/:idOrCode — con asignaturas. */
export function getCurriculum(idOrCode: string): Promise<Curriculum> {
  return request<Curriculum>({ url: `/curricula/${encodeURIComponent(idOrCode)}` });
}

export function createCurriculum(payload: CurriculumPayload): Promise<Curriculum> {
  return request<Curriculum>({ method: 'POST', url: '/curricula', data: payload });
}

export function updateCurriculum(id: string, payload: Partial<CurriculumPayload>): Promise<Curriculum> {
  return request<Curriculum>({ method: 'PATCH', url: `/curricula/${id}`, data: payload });
}

export function deleteCurriculum(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/curricula/${id}` });
}

/** Las operaciones de asignaturas devuelven el pensum completo actualizado. */
export function createSubject(curriculumId: string, payload: SubjectPayload): Promise<Curriculum> {
  return request<Curriculum>({ method: 'POST', url: `/curricula/${curriculumId}/subjects`, data: payload });
}

export function updateSubject(curriculumId: string, subjectId: string, payload: Partial<SubjectPayload>): Promise<Curriculum> {
  return request<Curriculum>({ method: 'PATCH', url: `/curricula/${curriculumId}/subjects/${subjectId}`, data: payload });
}

export function deleteSubject(curriculumId: string, subjectId: string): Promise<Curriculum> {
  return request<Curriculum>({ method: 'DELETE', url: `/curricula/${curriculumId}/subjects/${subjectId}` });
}

/** POST /api/curricula/:id/import — todo o nada; 422 IMPORT_INVALID trae details.errors por fila. */
export function importSubjects(
  curriculumId: string,
  file: File,
  mode: ImportMode,
  onProgress?: (percent: number) => void
): Promise<ImportResult> {
  const form = new FormData();
  form.append('mode', mode);
  form.append('file', file);
  return upload<ImportResult>(`/curricula/${curriculumId}/import`, form, onProgress);
}

/** Plantilla vacía o, con `curriculum`, sus asignaturas listas para editar y reimportar. */
export async function downloadCurriculumSheet(curriculum?: Curriculum): Promise<void> {
  const blob = await requestBlob({ url: curriculum ? `/curricula/${curriculum.id}/export` : '/curricula/template', timeout: 60000 });
  saveBlob(blob, curriculum ? `pensum-${curriculum.code}.xlsx` : 'plantilla-pensum.xlsx');
}
