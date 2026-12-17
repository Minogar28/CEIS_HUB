const { AREAS } = require('../Shared/curriculum');

const iso = (d) => (d ? new Date(d).toISOString() : undefined);

/** Asignatura → Subject (FRONTEND/src/types/curriculum.types.ts). `unlocks` se deriva de los prerrequisitos. */
const toSubjectDto = (s, unlocks = []) => ({
  id: String(s.id),
  code: s.code,
  name: s.name,
  semester: Number(s.semester),
  credits: Number(s.credits),
  area: s.area,
  areaLabel: AREAS[s.area] || s.area,
  prerequisites: s.prerequisites || [],
  unlocks,
  description: s.description || '',
  syllabusSummary: s.syllabusSummary || [],
  isElective: Boolean(s.isElective),
});

const subjectsDto = (subjects) => {
  const unlocks = new Map();
  subjects.forEach((s) => (s.prerequisites || []).forEach((code) => {
    if (!unlocks.has(code)) unlocks.set(code, []);
    unlocks.get(code).push(s.code);
  }));
  return subjects.map((s) => toSubjectDto(s, unlocks.get(s.code) || []));
};

/** Pensum → Curriculum. Con `subjects` cuando se cargaron. */
const toCurriculumDto = (c) => {
  const subjects = c.subjects ? subjectsDto(c.subjects) : undefined;
  return {
    id: String(c.id),
    name: c.name,
    code: c.code,
    year: c.year,
    description: c.description || '',
    isCurrent: c.isCurrent,
    subjectsCount: subjects ? subjects.length : Number((c.get && c.get('subjectsCount')) || 0),
    totalCredits: subjects
      ? subjects.reduce((acc, s) => acc + s.credits, 0)
      : Number((c.get && c.get('totalCredits')) || 0),
    ...(subjects ? { subjects } : {}),
    createdAt: iso(c.createdAt),
    updatedAt: iso(c.updatedAt),
  };
};

module.exports = { toCurriculumDto, toSubjectDto, subjectsDto };
