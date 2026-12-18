import { request } from './http';
import type { SemesterTip, SemesterTipPayload, StudyGuide, StudyResource, StudyResourcePayload } from '@/types/studyGuide.types';

/** GET /api/study-guides/:idOrCode — público; sin `semester` devuelve todo el pensum. */
export function getStudyGuide(idOrCode: string, semester?: number): Promise<StudyGuide> {
  return request<StudyGuide>({ url: `/study-guides/${encodeURIComponent(idOrCode)}`, params: semester ? { semester } : {} });
}

export function createStudyResource(subjectId: string, payload: StudyResourcePayload): Promise<StudyResource> {
  return request<StudyResource>({ method: 'POST', url: `/study-guides/subjects/${subjectId}/resources`, data: payload });
}

export function updateStudyResource(resourceId: string, payload: Partial<StudyResourcePayload>): Promise<StudyResource> {
  return request<StudyResource>({ method: 'PATCH', url: `/study-guides/resources/${resourceId}`, data: payload });
}

export function deleteStudyResource(resourceId: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/study-guides/resources/${resourceId}` });
}

export function createSemesterTip(curriculumId: string, payload: SemesterTipPayload): Promise<SemesterTip> {
  return request<SemesterTip>({ method: 'POST', url: `/study-guides/${curriculumId}/semester-tips`, data: payload });
}

export function updateSemesterTip(tipId: string, payload: Partial<SemesterTipPayload>): Promise<SemesterTip> {
  return request<SemesterTip>({ method: 'PATCH', url: `/study-guides/semester-tips/${tipId}`, data: payload });
}

export function deleteSemesterTip(tipId: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/study-guides/semester-tips/${tipId}` });
}
