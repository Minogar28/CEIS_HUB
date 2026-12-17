/** BoardMember (modelo) → BoardMember (FRONTEND/src/types/ceis.types.ts). */
const toBoardMemberDto = (m) => ({
  id: String(m.id),
  periodId: String(m.periodId),
  name: m.name,
  role: m.role,
  semester: m.semester,
  email: m.email,
  bio: m.bio,
  avatar: m.avatarUrl || undefined,
  githubUrl: m.githubUrl || undefined,
  linkedinUrl: m.linkedinUrl || undefined,
  isExecutive: m.isExecutive,
  isActive: m.isActive,
  order: m.order,
});

/** BoardPeriod → BoardPeriod (front). Los conteos solo vienen en los listados. */
const toBoardPeriodDto = (p) => {
  const membersCount = p.get ? p.get('membersCount') : undefined;
  const representativesCount = p.get ? p.get('representativesCount') : undefined;
  return {
    id: String(p.id),
    name: p.name,
    startDate: p.startDate,
    endDate: p.endDate || null,
    description: p.description,
    groupPhoto: p.groupPhotoUrl || undefined,
    isCurrent: p.isCurrent,
    ...(membersCount !== undefined && membersCount !== null ? { membersCount: Number(membersCount) } : {}),
    ...(representativesCount !== undefined && representativesCount !== null ? { representativesCount: Number(representativesCount) } : {}),
  };
};

const toRepresentativeDto = (r) => ({
  id: String(r.id),
  periodId: String(r.periodId),
  semester: r.semester,
  shift: r.shift,
  name: r.name,
  email: r.email || undefined,
  photo: r.photoUrl || undefined,
  isActive: r.isActive,
});

module.exports = { toBoardMemberDto, toBoardPeriodDto, toRepresentativeDto };
