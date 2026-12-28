/** Seedbed (modelos) → Seedbed / SeedbedApplication (FRONTEND/src/types/seedbeds.types.ts). */
const iso = (value) => (value ? new Date(value).toISOString() : undefined);
const dateToIso = (value) => (value ? new Date(`${value}T00:00:00.000Z`).toISOString() : undefined);

const toTutorDto = (tutor) => ({
  userId: String(tutor.userId),
  name: tutor.user ? `${tutor.user.firstName} ${tutor.user.lastName}`.trim() || tutor.user.username : '',
  email: tutor.user ? tutor.user.email : '',
  department: tutor.department || undefined,
});

/**
 * `includePrivate` solo para quien administra el semillero: el código estudiantil es la clave
 * inicial de la cuenta del integrante, así que ni el código ni el correo salen en la ficha pública.
 */
const toMemberDto = (m, { includePrivate = false } = {}) => ({
  id: String(m.id),
  name: m.name,
  semester: m.semester,
  role: m.role,
  joinedAt: iso(m.joinedAt),
  ...(includePrivate ? { studentCode: m.studentCode, email: m.email, shift: m.shift || undefined } : {}),
});

const toProjectDto = (p) => ({
  id: String(p.id),
  title: p.title,
  description: p.description,
  year: p.year,
  status: p.status,
});

/** Ficha del semillero; sin `includePrivate` no lleva códigos ni correos de estudiantes (líder e integrantes). */
const toSeedbedDto = (s, { includePrivate = false } = {}) => ({
  id: String(s.id),
  name: s.name,
  acronym: s.acronym,
  slug: s.slug,
  researchLine: s.researchLine,
  description: s.description,
  fullDescription: s.fullDescription,
  tutors: (s.tutors || []).map(toTutorDto),
  teachers: s.teachers || [],
  leader: includePrivate ? { name: s.leaderName, studentCode: s.leaderStudentCode, email: s.leaderEmail } : { name: s.leaderName },
  members: (s.members || []).map((m) => toMemberDto(m, { includePrivate })),
  status: s.status,
  foundedAt: dateToIso(s.foundedAt),
  capacity: s.capacity ?? null,
  meetingSchedule: s.meetingSchedule,
  meetingPlace: s.meetingPlace,
  contactEmail: s.contactEmail,
  socialLinks: s.socialLinks || {},
  projects: (s.projects || []).map(toProjectDto),
  logoUrl: s.logoUrl || undefined,
  tags: s.tags || [],
  createdAt: iso(s.createdAt),
  updatedAt: iso(s.updatedAt),
});

const toApplicationDto = (a) => ({
  id: String(a.id),
  seedbedId: String(a.seedbedId),
  seedbedName: a.seedbed ? a.seedbed.name : '',
  applicantName: a.applicantName,
  applicantEmail: a.applicantEmail,
  studentCode: a.studentCode,
  semester: a.semester,
  shift: a.shift || undefined,
  motivation: a.motivation,
  status: a.status,
  createdAt: iso(a.createdAt),
  reviewedAt: iso(a.reviewedAt),
  reviewNote: a.reviewNote || undefined,
});

module.exports = { toSeedbedDto, toApplicationDto, toMemberDto, toProjectDto };
