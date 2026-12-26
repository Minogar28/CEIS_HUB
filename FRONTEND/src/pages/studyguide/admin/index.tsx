import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, ListVideo } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { useClientPagination } from '@/hooks/useClientPagination';
import { ModuleForm } from '@/pages/settings/components/ModuleForm';
import { ROUTES } from '@/routes/routes';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';
import type { GuideSubject } from '@/types/studyGuide.types';
import { useStudyGuideAdmin } from './hooks/useStudyGuideAdmin';
import { SemesterTipsModal } from './components/SemesterTipsModal';
import { SubjectResourcesModal, type SubjectRef } from './components/SubjectResourcesModal';

/**
 * Guía de estudio en el panel, separada del pensum: tips por semestre, recursos por asignatura
 * y el encabezado de la página pública. Las asignaturas se editan en el módulo Pensum.
 */
export const StudyGuideAdmin: React.FC = () => {
  const g = useStudyGuideAdmin();
  const [resourcesSubject, setResourcesSubject] = useState<SubjectRef | null>(null);
  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const pagination = useClientPagination(g.filtered, 12, `${g.curriculum?.code}|${g.semester}|${g.search}`);
  const { curriculum } = g;

  if (g.versions.error) {
    return (
      <EmptyState
        title="No se pudieron cargar los pensums"
        description={g.versions.error.message}
        action={<Button variant="outline" size="sm" onClick={g.versions.reload}>Reintentar</Button>}
      />
    );
  }

  const columns: Column<GuideSubject>[] = [
    {
      key: 'name',
      header: 'Asignatura',
      render: (s) => (
        <div className="min-w-0">
          <span className="font-semibold text-fg">{s.name}</span>
          <span className="block text-sm text-fg-muted tabular-nums">{s.code}</span>
        </div>
      ),
    },
    { key: 'semester', header: 'Semestre', numeric: true, render: (s) => <span className="tabular-nums">{s.semester}</span> },
    { key: 'credits', header: 'Créditos', numeric: true, hideOnMobile: true, render: (s) => <span className="tabular-nums">{s.credits}</span> },
    {
      key: 'resources',
      header: 'Recursos',
      render: (s) =>
        s.resources.length ? <Badge variant="primary">{s.resources.length}</Badge> : <span className="text-xs text-fg-muted">Sin recursos</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (s) => (
        <IconButton
          label={`Recursos de ${s.name}`}
          onClick={() => setResourcesSubject({ id: s.id, name: s.name, code: s.code, semester: s.semester, credits: s.credits })}
        >
          <ListVideo className="h-4 w-4" />
        </IconButton>
      ),
    },
  ];

  const tipsSemester = g.semester === 'all' ? undefined : Number(g.semester);

  return (
    <>
      <PageHeader
        title="Guía de estudio"
        description={
          curriculum ? (
            <span className="tabular-nums">
              {curriculum.name} · {curriculum.code} · Creado en {curriculum.year} · Jornada {(CURRICULUM_SHIFT_LABELS[curriculum.shift] ?? 'Diurna').toLowerCase()} ·{' '}
              {g.tips.length} tips · {g.resourcesCount} recursos
            </span>
          ) : (
            'Tips por semestre y recursos de apoyo de cada asignatura.'
          )
        }
        actions={
          curriculum &&
          g.semesters.length > 0 && (
            <Button variant="outline" size="sm" leftIcon={<Lightbulb className="h-4 w-4" />} onClick={() => setIsTipsOpen(true)}>
              Tips por semestre
            </Button>
          )
        }
      />

      {!g.versions.isLoading && g.curricula.length === 0 ? (
        <EmptyState
          title="Aún no hay pensums"
          description="La guía se arma sobre las asignaturas de un pensum. Crea uno primero en el módulo Pensum."
          action={
            <Link to={ROUTES.adminCurricula} className="text-sm font-semibold text-ceis-primary hover:underline">
              Ir a Pensum
            </Link>
          }
        />
      ) : (
        <DataTable
          label="Asignaturas y sus recursos"
          columns={columns}
          data={pagination.pageItems}
          rowKey={(s) => s.id}
          isLoading={g.versions.isLoading || g.guide.isLoading}
          error={g.guide.error}
          onRetry={g.guide.reload}
          isFiltered={Boolean(g.search) || g.semester !== 'all'}
          onClearFilters={() => {
            g.setSearch('');
            g.setSemester('all');
          }}
          emptyTitle="Este pensum aún no tiene asignaturas"
          emptyDescription="Añádelas en el módulo Pensum para poder cargarles recursos."
          toolbar={
            <TableToolbar
              search={{ value: g.search, onChange: g.setSearch, placeholder: 'Buscar asignatura o recurso…', label: 'Buscar asignatura' }}
              filters={[
                {
                  key: 'curriculum',
                  type: 'search-list',
                  label: 'Pensum',
                  required: true,
                  value: curriculum?.code ?? '',
                  onChange: g.selectCurriculum,
                  options: g.curriculumOptions,
                  searchLabel: 'Buscar pensum',
                  searchPlaceholder: 'Nombre, código o año…',
                  emptyText: 'Ningún pensum coincide con la búsqueda.',
                },
                { key: 'semester', label: 'Semestre', options: g.semesterOptions, value: g.semester, onChange: g.setSemester },
              ]}
            />
          }
          footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
        />
      )}

      <Card className="mt-8 space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="text-base font-bold text-fg">Encabezado de la página pública</h2>
          <p className="mt-1 text-sm text-fg-muted">Título y descripción que se ven arriba de la Guía de estudio.</p>
        </div>
        <ModuleForm module="studyguide" onDirtyChange={() => undefined} />
      </Card>

      {curriculum && resourcesSubject && (
        <SubjectResourcesModal
          curriculumId={curriculum.id}
          subject={resourcesSubject}
          onClose={() => setResourcesSubject(null)}
          onChanged={g.guide.reload}
        />
      )}
      {curriculum && isTipsOpen && (
        <SemesterTipsModal
          curriculumId={curriculum.id}
          semesters={g.semesters}
          initialSemester={tipsSemester}
          onClose={() => setIsTipsOpen(false)}
          onChanged={g.guide.reload}
        />
      )}
    </>
  );
};

export default StudyGuideAdmin;
