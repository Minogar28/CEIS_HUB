import { Lock, Unlock, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Subject } from '@/types/curriculum.types';
import { getSubjectByCode } from '../helpers/curriculum';

interface SubjectDetailModalProps {
  subject: Subject;
  isPassed: boolean;
  onTogglePassed: (subject: Subject) => void;
  onClose: () => void;
}

/** Modal con el detalle de una asignatura: descripción, temario y dependencias. */
export const SubjectDetailModal: React.FC<SubjectDetailModalProps> = ({
  subject: selectedSubject,
  isPassed,
  onTogglePassed,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
    <div className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl border border-border p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
      {/* Header Modal */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-mono font-bold text-ceis-primary block mb-1">
            CÓDIGO: {selectedSubject.code} · SEMESTRE {selectedSubject.semester}
          </span>
          <h3 className="text-xl font-bold text-fg leading-snug">{selectedSubject.name}</h3>
        </div>
        <button onClick={onClose} className="p-1 text-fg-subtle hover:text-fg rounded-full">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Badges de Créditos y Área */}
      <div className="flex flex-wrap gap-2">
        <span className="px-3 py-1 rounded-xl bg-ceis-dark text-white text-xs font-bold">
          {selectedSubject.credits} Créditos Académicos
        </span>
        <span className="px-3 py-1 rounded-xl bg-surface-3 text-fg text-xs font-medium">
          Área: {selectedSubject.areaLabel}
        </span>
      </div>

      {/* Descripción */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle">
          Descripción de la Asignatura
        </h4>
        <p className="text-xs sm:text-sm text-fg-muted leading-relaxed bg-surface-2 p-3.5 rounded-2xl border border-border">
          {selectedSubject.description}
        </p>
      </div>

      {/* Temario Resumido si existe */}
      {selectedSubject.syllabusSummary && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle">
            Ejes Temáticos Principales
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {selectedSubject.syllabusSummary.map((topic, i) => (
              <span key={i} className="text-xs bg-surface-3 text-fg px-2.5 py-1 rounded-lg font-medium">
                • {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Prerrequisitos */}
      <div className="space-y-2 pt-2 border-t border-border">
        <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle flex items-center gap-1">
          <Lock className="w-3.5 h-3.5 text-amber-500" /> Prerrequisitos Obligatorios
        </h4>
        {selectedSubject.prerequisites.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            {selectedSubject.prerequisites.map((prCode) => {
              const prSubj = getSubjectByCode(prCode);
              return (
                <div
                  key={prCode}
                  className="flex items-center justify-between bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3 py-2 rounded-xl text-xs"
                >
                  <span className="font-semibold text-amber-900 dark:text-amber-300">
                    {prSubj ? prSubj.name : `Asignatura ${prCode}`}
                  </span>
                  <span className="text-[10px] text-amber-700 dark:text-amber-300 font-mono">
                    Semestre {prSubj?.semester}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-fg-muted italic">
            Esta materia no requiere prerrequisitos previos.
          </p>
        )}
      </div>

      {/* Materias que Desbloquea */}
      <div className="space-y-2 pt-2 border-t border-border">
        <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle flex items-center gap-1">
          <Unlock className="w-3.5 h-3.5 text-emerald-500" /> Habilita para Cursar
        </h4>
        {selectedSubject.unlocks.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            {selectedSubject.unlocks.map((unCode) => {
              const unSubj = getSubjectByCode(unCode);
              return (
                <div
                  key={unCode}
                  className="flex items-center justify-between bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 rounded-xl text-xs"
                >
                  <span className="font-semibold text-emerald-900 dark:text-emerald-300">
                    {unSubj ? unSubj.name : `Asignatura ${unCode}`}
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono">
                    Semestre {unSubj?.semester}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-fg-muted italic">
            Asignatura terminal o sin dependencias posteriores directas.
          </p>
        )}
      </div>

      {/* Modal Actions */}
      <div className="pt-3 border-t border-border flex items-center justify-between">
        <Button
          variant={isPassed ? 'danger' : 'primary'}
          size="sm"
          onClick={() => onTogglePassed(selectedSubject)}
        >
          {isPassed ? 'Desmarcar Aprobada' : 'Marcar como Aprobada'}
        </Button>
        <Button variant="outline" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  </div>
);
