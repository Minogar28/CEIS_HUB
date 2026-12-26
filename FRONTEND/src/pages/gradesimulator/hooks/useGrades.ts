import { useMemo, useState } from 'react';
import type { GuideSubject } from '@/types/studyGuide.types';
import {
  clearGrades,
  loadGrades,
  loadSelection,
  loadTarget,
  saveGrades,
  saveSelection,
  saveTarget,
  simulateSubject,
  summarize,
  type GradeEntry,
  type GradeField,
} from '../helpers/grades';

/**
 * Materias elegidas, notas y meta del simulador. Todo se guarda en este navegador, por versión
 * del pensum: el componente que lo usa se monta con key = código del pensum.
 * No hay materias por defecto: el estudiante agrega las que está cursando.
 */
export function useGrades(storageCode: string, subjects: GuideSubject[]) {
  const [selection, setSelection] = useState<string[]>(() => loadSelection(storageCode));
  const [grades, setGrades] = useState<Record<string, GradeEntry>>(() => loadGrades(storageCode));
  const [target, setTarget] = useState(() => loadTarget(storageCode));

  /** Las elegidas, en el orden del pensum; se ignoran códigos que ya no existan en él. */
  const selected = useMemo(() => {
    const chosen = new Set(selection);
    return subjects.filter((s) => chosen.has(s.code));
  }, [subjects, selection]);

  const sims = useMemo(() => selected.map((s) => simulateSubject(s, grades[s.code], target)), [selected, grades, target]);
  const summary = useMemo(() => summarize(sims), [sims]);
  const hasGrades = selected.some((s) => grades[s.code]);

  const persistGrades = (next: Record<string, GradeEntry>) => {
    if (Object.keys(next).length === 0) clearGrades(storageCode);
    else saveGrades(storageCode, next);
  };

  const update = (code: string, field: GradeField, value: number | undefined) => {
    setGrades((prev) => {
      const entry: GradeEntry = { ...prev[code] };
      if (value === undefined) delete entry[field];
      else entry[field] = value;
      const next = { ...prev };
      if (Object.keys(entry).length === 0) delete next[code];
      else next[code] = entry;
      persistGrades(next);
      return next;
    });
  };

  const changeTarget = (value: number) => {
    setTarget(value);
    saveTarget(storageCode, value);
  };

  /** Reemplaza las materias elegidas (desde el selector). Las notas de las que se quitan se borran. */
  const setSelected = (codes: string[]) => {
    setSelection(codes);
    saveSelection(storageCode, codes);
    setGrades((prev) => {
      const keep = new Set(codes);
      const next = Object.fromEntries(Object.entries(prev).filter(([code]) => keep.has(code)));
      persistGrades(next);
      return next;
    });
  };

  const remove = (code: string) => setSelected(selection.filter((c) => c !== code));

  /** Borra las notas de las materias elegidas; la selección y la meta se conservan. */
  const resetGrades = () => {
    setGrades({});
    clearGrades(storageCode);
  };

  return { selection, selected, grades, target, sims, summary, hasGrades, update, changeTarget, setSelected, remove, resetGrades };
}
