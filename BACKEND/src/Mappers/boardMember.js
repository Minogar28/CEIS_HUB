/** BoardMember (modelo) → BoardMember (FRONTEND/src/types/ceis.types.ts). */
const toBoardMemberDto = (m) => ({
  id: String(m.id),
  name: m.name,
  role: m.role,
  semester: m.semester,
  email: m.email,
  bio: m.bio,
  avatar: m.avatarUrl || undefined,
  githubUrl: m.githubUrl || undefined,
  linkedinUrl: m.linkedinUrl || undefined,
  isExecutive: m.isExecutive,
  order: m.order,
});

module.exports = { toBoardMemberDto };
