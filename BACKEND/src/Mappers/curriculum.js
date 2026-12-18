const iso = (d) => (d ? new Date(d).toISOString() : undefined);

/** Asignatura → Subject (FRONTEND/src/types/curriculum.types.ts). `unlocks` se deriva de los prerrequisitos. */
const toSubjectDto = (s, unlocks = [], areaNames = {}) => ({
  id: String(s.id),
  code: s.code,
  name: s.name,
  semester: Number(s.semester),
  credits: Number(s.credits),
  area: s.area,
  areaLabel: areaNames[s.area] || s.area,
  prerequisites: s.prerequisites || [],
  unlocks,
  description: s.description || '',
  syllabusSummary: s.syllabusSummary || [],
  isElective: Boolean(s.isElective),
});

/** `areaNames`: { clave: nombre } del catálogo de áreas. */
const subjectsDto = (subjects, areaNames = {}) => {
  const unlocks = new Map();
  subjects.forEach((s) => (s.prerequisites || []).forEach((code) => {
    if (!unlocks.has(code)) unlocks.set(code, []);
    unlocks.get(code).push(s.code);
  }));
  return subjects.map((s) => toSubjectDto(s, unlocks.get(s.code) || [], areaNames));
};

/** Pensum → Curriculum. Con `subjects` cuando se cargaron. */
const toCurriculumDto = (c, areaNames = {}) => {
  const subjects = c.subjects ? subjectsDto(c.subjects, areaNames) : undefined;
  return {
    id: String(c.id),
    name: c.name,
    code: c.code,
    year: c.year,
    shift: c.shift || 'day',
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

/** Recurso de apoyo → StudyResource (FRONTEND/src/types/curriculum.types.ts). */
const toStudyResourceDto = (r) => ({
  id: String(r.id),
  subjectId: String(r.subjectId),
  type: r.type,
  title: r.title,
  url: r.url || undefined,
  description: r.description || '',
  order: Number(r.order),
});

/** Tip de semestre → SemesterTip. */
const toSemesterTipDto = (t) => ({
  id: String(t.id),
  curriculumId: String(t.curriculumId),
  semester: Number(t.semester),
  type: t.type,
  title: t.title,
  url: t.url || undefined,
  description: t.description || '',
  order: Number(t.order),
});

/** Asignatura dentro de la guía: lo mínimo que necesita la página pública. */
const toGuideSubjectDto = (s, resources) => ({
  id: String(s.id),
  code: s.code,
  name: s.name,
  semester: Number(s.semester),
  credits: Number(s.credits),
  resources: resources.map(toStudyResourceDto),
});

module.exports = { toCurriculumDto, toSubjectDto, subjectsDto, toStudyResourceDto, toSemesterTipDto, toGuideSubjectDto };
