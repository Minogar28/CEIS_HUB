import React, { useState } from 'react';
import { BookMarked, Calculator, HardDrive, ListPlus, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CardGridState } from '@/components/ui/CardGridState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterMenu } from '@/components/ui/FilterMenu';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import type { GuideSubject } from '@/types/studyGuide.types';
import { SimulatorSummary } from './components/SimulatorSummary';
import { SubjectPicker } from './components/SubjectPicker';
import { CUTS, SubjectGradeRow, pct } from './components/SubjectGradeRow';
import { useGrades } from './hooks/useGrades';
import { useSimulatorScope } from './hooks/useSimulatorScope';

interface BoardProps {
  storageCode: string;
  subjects: GuideSubject[];
  /** Selector de pensum: va en la barra, junto a las acciones. */
  curriculumFilter: React.ReactNode;
}

/** Materias elegidas, resumen y filas. Se monta con key = pensum para leer lo guardado de ese pensum. */
const SimulatorBoard: React.FC<BoardProps> = ({ storageCode, subjects, curriculumFilter }) => {
  const g = useGrades(storageCode, subjects);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const hasSelection = g.selected.length > 0;
  const credits = g.selected.reduce((sum, s) => sum + s.credits, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="simulador-materias" className="text-lg font-semibold text-fg">
          Tus materias
          {hasSelection && (
            <span className="ml-2 text-sm font-normal tabular-nums text-fg-muted">
              {g.selected.length} · {credits} créditos
            </span>
          )}
        </h2>
        <div className="flex items-center gap-2">
          {g.hasGrades && (
            <Button variant="ghost" size="sm" leftIcon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => setConfirmReset(true)}>
              Borrar notas
            </Button>
          )}
          {hasSelection && (
            <Button variant="outline" size="sm" leftIcon={<ListPlus className="h-4 w-4" aria-hidden />} onClick={() => setPickerOpen(true)}>
              Elegir materias
            </Button>
          )}
          {curriculumFilter}
        </div>
      </div>

      {hasSelection ? (
        <>
          <SimulatorSummary summary={g.summary} target={g.target} onTargetChange={g.changeTarget} />
          <section aria-labelledby="simulador-materias" className="space-y-3">
            <p className="text-xs tabular-nums text-fg-muted">{CUTS.map((c) => `${c.label} ${pct(c.weight)}`).join(' · ')}</p>
            <ol className="space-y-2.5">
              {g.sims.map((sim) => (
                <SubjectGradeRow
                  key={sim.subject.id}
                  sim={sim}
                  entry={g.grades[sim.subject.code]}
                  target={g.target}
                  onChange={(field, value) => g.update(sim.subject.code, field, value)}
                  onRemove={() => g.remove(sim.subject.code)}
                />
              ))}
            </ol>
          </section>
        </>
      ) : (
        <EmptyState
          icon={<ListPlus className="h-6 w-6" />}
          title="Elige las materias que quieres simular"
          description="Agrega las que estás cursando, de uno o varios semestres. Después escribes tus cortes y ves cuánto necesitas."
          action={
            <Button leftIcon={<ListPlus className="h-4 w-4" aria-hidden />} onClick={() => setPickerOpen(true)}>
              Elegir materias
            </Button>
          }
        />
      )}

      <SubjectPicker open={pickerOpen} onClose={() => setPickerOpen(false)} subjects={subjects} selected={g.selection} onConfirm={(codes) => {
        g.setSelected(codes);
        setPickerOpen(false);
      }} />

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          g.resetGrades();
          setConfirmReset(false);
        }}
        title="¿Borrar las notas?"
        message="Se quitan los cortes escritos. Tus materias elegidas y tu meta se conservan."
        confirmLabel="Borrar notas"
        variant="danger"
      />
    </div>
  );
};

/** Simulador de notas: módulo propio, visible para los roles con grade_simulator.use. */
export const GradeSimulatorPage: React.FC = () => {
  const s = useSimulatorScope();

  const curriculumFilter = s.curricula.length > 1 && (
    <FilterMenu
      filters={[
        {
          key: 'curriculum',
          type: 'search-list' as const,
          label: 'Pensum',
          required: true,
          searchLabel: 'Buscar pensum',
          searchPlaceholder: 'Nombre, código, año o jornada',
          emptyText: 'Ningún pensum coincide con la búsqueda.',
          options: s.curriculumOptions,
          value: s.curriculum?.code ?? '',
          onChange: s.selectCurriculum,
        },
      ]}
    />
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <PublicPageHeader
        title="Simulador de notas"
        description="Elige tus materias, escribe tus cortes y mira cuánto necesitas en el siguiente para llegar a tu meta. Con los tres cortes ves la definitiva y tu promedio."
      />

      {s.curriculum && (
        <p className="-mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-fg-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-fg">
            <BookMarked className="h-4 w-4 text-ceis-dark dark:text-ceis-accent" aria-hidden />
            {s.curriculum.name} · {s.curriculum.code}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <HardDrive className="h-4 w-4" aria-hidden />
            Tus materias y notas se guardan solo en este navegador
          </span>
        </p>
      )}

      <CardGridState isLoading={s.isLoading} error={s.error} onRetry={s.reload}>
        {s.curricula.length === 0 ? (
          <EmptyState icon={<Calculator className="h-6 w-6" />} title="Aún no hay pensum publicado" description="Cuando se publique podrás simular tus notas aquí." />
        ) : !s.curriculum || s.subjects.length === 0 ? (
          <EmptyState icon={<Calculator className="h-6 w-6" />} title="Sin asignaturas" description="Este pensum no tiene asignaturas cargadas." />
        ) : (
          <SimulatorBoard key={s.curriculum.code} storageCode={s.curriculum.code} subjects={s.subjects} curriculumFilter={curriculumFilter} />
        )}
      </CardGridState>
    </div>
  );
};

export default GradeSimulatorPage;
