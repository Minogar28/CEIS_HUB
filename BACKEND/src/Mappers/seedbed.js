/** Seedbed (modelos) → Seedbed / SeedbedApplication (FRONTEND/src/types/seedbeds.types.ts). */
const iso = (value) => (value ? new Date(value).toISOString() : undefined);
const dateToIso = (value) => (value ? new Date(`${value}T00:00:00.000Z`).toISOString() : undefined);

const toTutorDto = (tutor) => ({
  userId: String(tutor.userId),
  name: tutor.user ? `${tutor.user.firstName} ${tutor.user.lastName}`.trim() || tutor.user.username : '',
  email: tutor.user ? tutor.user.email : '',
  department: tutor.department || undefined,
});

const toMemberDto = (m) => ({
  id: String(m.id),
  name: m.name,
  studentCode: m.studentCode,
  semester: m.semester,
  email: m.email,
  role: m.role,
  joinedAt: iso(m.joinedAt),
});

const toProjectDto = (p) => ({
  id: String(p.id),
  title: p.title,
  description: p.description,
  year: p.year,
  status: p.status,
});

const toSeedbedDto = (s) => ({
  id: String(s.id),
  name: s.name,
  acronym: s.acronym,
  slug: s.slug,
  researchLine: s.researchLine,
  description: s.description,
  fullDescription: s.fullDescription,
  tutors: (s.tutors || []).map(toTutorDto),
  leader: { name: s.leaderName, studentCode: s.leaderStudentCode, email: s.leaderEmail },
  members: (s.members || []).map(toMemberDto),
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
  motivation: a.motivation,
  status: a.status,
  createdAt: iso(a.createdAt),
  reviewedAt: iso(a.reviewedAt),
  reviewNote: a.reviewNote || undefined,
});

module.exports = { toSeedbedDto, toApplicationDto, toMemberDto, toProjectDto };
