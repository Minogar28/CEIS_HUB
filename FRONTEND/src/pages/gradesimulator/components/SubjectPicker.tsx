import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ModalActions } from '@/components/ui/ModalActions';
import { normalizeText } from '@/helpers/text';
import { cn } from '@/helpers/utils';
import type { GuideSubject } from '@/types/studyGuide.types';

interface SubjectPickerProps {
  open: boolean;
  onClose: () => void;
  subjects: GuideSubject[];
  /** Códigos ya elegidos: el selector abre con ellos marcados. */
  selected: string[];
  onConfirm: (codes: string[]) => void;
}

/** Selector de materias a simular: búsqueda y lista agrupada por semestre con casillas. */
export const SubjectPicker: React.FC<SubjectPickerProps> = ({ open, onClose, subjects, selected, onConfirm }) => (
  <Modal open={open} onClose={onClose} title="Elige tus materias" description="Marca las que estás cursando. Puedes mezclar semestres." size="lg">
    {/* Se monta al abrir: arranca siempre desde lo que ya estaba elegido */}
    {open && <PickerBody subjects={subjects} selected={selected} onCancel={onClose} onConfirm={onConfirm} />}
  </Modal>
);

const PickerBody: React.FC<{ subjects: GuideSubject[]; selected: string[]; onCancel: () => void; onConfirm: (codes: string[]) => void }> = ({
  subjects,
  selected,
  onCancel,
  onConfirm,
}) => {
  const [draft, setDraft] = useState(() => new Set(selected));
  const [search, setSearch] = useState('');

  const groups = useMemo(() => {
    const needle = normalizeText(search.trim());
    const visible = needle ? subjects.filter((s) => normalizeText(`${s.name} ${s.code}`).includes(needle)) : subjects;
    const bySemester = new Map<number, GuideSubject[]>();
    visible.forEach((s) => bySemester.set(s.semester, [...(bySemester.get(s.semester) ?? []), s]));
    return [...bySemester.entries()];
  }, [subjects, search]);

  const toggle = (code: string) =>
    setDraft((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });

  const credits = subjects.filter((s) => draft.has(s.code)).reduce((sum, s) => sum + s.credits, 0);

  return (
    <div className="space-y-4">
      <Input
        aria-label="Buscar materia"
        placeholder="Nombre o código"
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        rightIcon={
          search ? (
            <button type="button" onClick={() => setSearch('')} aria-label="Limpiar búsqueda" className="cursor-pointer hover:text-fg">
              <X className="h-4 w-4" />
            </button>
          ) : undefined
        }
        autoFocus
      />

      <div className="max-h-[50vh] space-y-5 overflow-y-auto pr-1">
        {groups.length === 0 && <p className="py-6 text-center text-sm text-fg-muted">Ninguna materia coincide con la búsqueda.</p>}
        {groups.map(([semester, items]) => (
          <fieldset key={semester} className="space-y-1.5">
            <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-fg-muted">Semestre {semester}</legend>
            {items.map((s) => {
              const checked = draft.has(s.code);
              return (
                <label
                  key={s.code}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ceis-dark/30',
                    checked ? 'border-ceis-dark/40 bg-ceis-dark/[0.05] dark:border-ceis-accent/50 dark:bg-ceis-accent/10' : 'border-border hover:bg-surface-3'
                  )}
                >
                  <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggle(s.code)} />
                  <span
                    aria-hidden
                    className={cn(
                      'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors',
                      checked ? 'border-ceis-dark bg-ceis-dark text-white dark:border-ceis-accent dark:bg-ceis-accent' : 'border-border-strong bg-surface'
                    )}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium leading-snug text-fg">{s.name}</span>
                    <span className="text-xs tabular-nums text-fg-muted">
                      {s.code} · {s.credits} {s.credits === 1 ? 'crédito' : 'créditos'}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-sm tabular-nums text-fg-muted" aria-live="polite">
          {draft.size === 0 ? 'Ninguna materia elegida' : `${draft.size} ${draft.size === 1 ? 'materia' : 'materias'} · ${credits} créditos`}
        </p>
        <div className="flex items-center gap-2">
          {draft.size > 0 && (
            <button type="button" onClick={() => setDraft(new Set())} className="cursor-pointer rounded-lg px-2 py-1 text-sm font-medium text-fg-muted hover:text-fg">
              Quitar todas
            </button>
          )}
          <ModalActions
            onCancel={onCancel}
            onConfirm={() => onConfirm(subjects.filter((s) => draft.has(s.code)).map((s) => s.code))}
            confirmLabel="Simular"
          />
        </div>
      </div>
    </div>
  );
};
