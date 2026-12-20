import { ChevronRight, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { Subject } from '@/types/curriculum.types';

interface SubjectDetailProps {
  subject: Subject;
  /** Asignaturas del mismo pensum, para mostrar nombre y semestre de prerrequisitos. */
  allSubjects: Subject[];
  isPassed: boolean;
  /** Abre el detalle de otra asignatura (un prerrequisito o una que habilita). */
  onSelectSubject: (subject: Subject) => void;
}

interface SubjectDetailModalProps extends SubjectDetailProps {
  onTogglePassed: (subject: Subject) => void;
  onClose: () => void;
}

const DependencyList: React.FC<{ codes: string[]; allSubjects: Subject[]; empty: string; onSelect: (subject: Subject) => void }> = ({
  codes,
  allSubjects,
  empty,
  onSelect,
}) =>
  codes.length ? (
    <ul className="space-y-1.5">
      {codes.map((code) => {
        const subj = allSubjects.find((s) => s.code === code);
        const meta = (
          <span className="shrink-0 text-xs text-fg-muted tabular-nums">
            {code}
            {subj ? ` · Semestre ${subj.semester}` : ''}
          </span>
        );
        return (
          <li key={code}>
            {subj ? (
              <button
                type="button"
                onClick={() => onSelect(subj)}
                aria-label={`Ver ${subj.name}, ${code}, semestre ${subj.semester}`}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-surface-2 px-3 py-2 text-left text-sm transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary"
              >
                <span className="font-medium text-fg group-hover:text-ceis-primary">{subj.name}</span>
                <span className="flex items-center gap-1">
                  {meta}
                  <ChevronRight className="h-3.5 w-3.5 text-fg-subtle" aria-hidden />
                </span>
              </button>
            ) : (
              <span className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 px-3 py-2 text-sm">
                <span className="font-medium text-fg">Asignatura {code}</span>
                {meta}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  ) : (
    <p className="text-sm text-fg-muted">{empty}</p>
  );

/** Cuerpo del detalle: lo comparten el modal (vista de lista) y el panel lateral de la malla. */
export const SubjectDetail: React.FC<SubjectDetailProps> = ({ subject, allSubjects, isPassed, onSelectSubject }) => (
  <div className="space-y-5">
    <div className="flex flex-wrap gap-2">
      <Badge variant="primary">{subject.credits} créditos</Badge>
      <Badge variant="secondary">{subject.areaLabel}</Badge>
      {subject.isElective && <Badge variant="info">Electiva</Badge>}
      {isPassed && <Badge variant="success">Aprobada</Badge>}
    </div>

    {subject.description && <p className="text-sm leading-relaxed text-fg-muted">{subject.description}</p>}

    {subject.syllabusSummary && subject.syllabusSummary.length > 0 && (
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-fg">Ejes temáticos</h3>
        <ul className="flex flex-wrap gap-1.5">
          {subject.syllabusSummary.map((topic) => (
            <li key={topic} className="rounded-lg bg-surface-3 px-2.5 py-1 text-xs font-medium text-fg">
              {topic}
            </li>
          ))}
        </ul>
      </section>
    )}

    <section className="space-y-2 border-t border-border pt-4">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-fg">
        <Lock className="h-4 w-4 text-fg-muted" /> Prerrequisitos
      </h3>
      <DependencyList codes={subject.prerequisites} allSubjects={allSubjects} empty="No requiere prerrequisitos." onSelect={onSelectSubject} />
    </section>

    <section className="space-y-2 border-t border-border pt-4">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-fg">
        <Unlock className="h-4 w-4 text-fg-muted" /> Habilita para cursar
      </h3>
      <DependencyList codes={subject.unlocks} allSubjects={allSubjects} empty="No es prerrequisito de otra asignatura." onSelect={onSelectSubject} />
    </section>
  </div>
);

export const PassedToggleButton: React.FC<{ subject: Subject; isPassed: boolean; onToggle: (subject: Subject) => void }> = ({ subject, isPassed, onToggle }) => (
  <Button variant={isPassed ? 'outline' : 'primary'} size="sm" leftIcon={<CheckCircle2 className="h-4 w-4" />} onClick={() => onToggle(subject)}>
    {isPassed ? 'Desmarcar aprobada' : 'Marcar como aprobada'}
  </Button>
);

/** Detalle de una asignatura en modal (vista de lista). */
export const SubjectDetailModal: React.FC<SubjectDetailModalProps> = ({ subject, allSubjects, isPassed, onSelectSubject, onTogglePassed, onClose }) => (
  <Modal
    open
    onClose={onClose}
    size="lg"
    title={subject.name}
    description={`Código ${subject.code} · Semestre ${subject.semester}`}
    footer={
      <>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cerrar
        </Button>
        <PassedToggleButton subject={subject} isPassed={isPassed} onToggle={onTogglePassed} />
      </>
    }
  >
    <SubjectDetail subject={subject} allSubjects={allSubjects} isPassed={isPassed} onSelectSubject={onSelectSubject} />
  </Modal>
);
