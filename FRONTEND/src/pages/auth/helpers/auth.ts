export const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));
