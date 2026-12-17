import type { SeedbedFormValues } from '@/helpers/validations/seedbed.schema';
import {
  RESEARCH_LINES,
  SEEDBED_STATUS_LABEL,
  type ResearchLine,
  type Seedbed,
  type SeedbedPayload,
  type SeedbedStatus,
  type SeedbedTutor,
} from '@/types/seedbeds.types';

export const LINE_OPTIONS = RESEARCH_LINES.map((line) => ({ value: line, label: line }));

export const SEEDBED_FORM_STATUS_OPTIONS = (
  Object.keys(SEEDBED_STATUS_LABEL) as SeedbedStatus[]
).map((status) => ({
  value: status,
  label: SEEDBED_STATUS_LABEL[status],
}));

export const EMPTY_SEEDBED_FORM: SeedbedFormValues = {
  name: '',
  acronym: '',
  researchLine: RESEARCH_LINES[0],
  description: '',
  fullDescription: '',
  status: 'en_formacion',
  foundedAt: new Date().toISOString().slice(0, 10),
  leaderName: '',
  leaderStudentCode: '',
  leaderEmail: '',
  capacity: '',
  meetingSchedule: '',
  meetingPlace: '',
  contactEmail: '',
  instagram: '',
  github: '',
  website: '',
  logoUrl: '',
  tags: '',
};

/** Aplana el semillero del backend a los campos planos del formulario. */
export function toFormValues(seedbed: Seedbed): SeedbedFormValues {
  return {
    name: seedbed.name,
    acronym: seedbed.acronym,
    researchLine: seedbed.researchLine,
    description: seedbed.description,
    fullDescription: seedbed.fullDescription,
    status: seedbed.status,
    foundedAt: seedbed.foundedAt.slice(0, 10),
    leaderName: seedbed.leader.name,
    leaderStudentCode: seedbed.leader.studentCode,
    leaderEmail: seedbed.leader.email,
    capacity: seedbed.capacity === null ? '' : String(seedbed.capacity),
    meetingSchedule: seedbed.meetingSchedule,
    meetingPlace: seedbed.meetingPlace,
    contactEmail: seedbed.contactEmail,
    instagram: seedbed.socialLinks?.instagram ?? '',
    github: seedbed.socialLinks?.github ?? '',
    website: seedbed.socialLinks?.website ?? '',
    logoUrl: seedbed.logoUrl ?? '',
    tags: seedbed.tags.join(', '),
  };
}

/** Reconstruye el payload anidado que espera la API. Los tutores viven aparte
 * del formulario RHF (se asignan por cuenta de usuario, no por texto libre). */
export function toPayload(values: SeedbedFormValues, tutors: SeedbedTutor[]): SeedbedPayload {
  const tutorDepartments = tutors.reduce<Record<string, string>>((acc, t) => {
    if (t.department) acc[t.userId] = t.department;
    return acc;
  }, {});

  return {
    name: values.name,
    acronym: values.acronym.toUpperCase(),
    researchLine: values.researchLine as ResearchLine,
    description: values.description,
    fullDescription: values.fullDescription,
    status: values.status,
    foundedAt: new Date(values.foundedAt).toISOString(),
    tutorUserIds: tutors.map((t) => t.userId),
    tutorDepartments,
    leader: {
      name: values.leaderName,
      studentCode: values.leaderStudentCode,
      email: values.leaderEmail,
    },
    capacity: values.capacity === '' ? null : Number(values.capacity),
    meetingSchedule: values.meetingSchedule,
    meetingPlace: values.meetingPlace,
    contactEmail: values.contactEmail,
    socialLinks: {
      instagram: values.instagram || undefined,
      github: values.github || undefined,
      website: values.website || undefined,
    },
    // Vacío = quitar el logo
    logoUrl: values.logoUrl ?? '',
    tags: (values.tags ?? '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}
