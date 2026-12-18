import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileSpreadsheet, Lightbulb, ListVideo, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { Can } from '@/components/auth/Can';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { useClientPagination } from '@/hooks/useClientPagination';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from '@/routes/routes';
import type { KnowledgeArea, Subject } from '@/types/curriculum.types';
import { useCurriculumEditor } from './hooks/useCurriculumEditor';
import { CurriculumFormModal } from './components/CurriculumFormModal';
import { ImportSubjectsModal } from './components/ImportSubjectsModal';
import { SubjectFormModal } from './components/SubjectFormModal';
import { SemesterTipsModal } from './components/SemesterTipsModal';
import { SubjectResourcesModal, type SubjectRef } from './components/SubjectResourcesModal';

/** Asignaturas de una versión del pensum: alta manual, edición e importación desde Excel. */
export const CurriculumEditor: React.FC = () => {
  const areaOptions = [{ value: 'all', label: 'Todas las áreas' }, ...useCatalogOptions('curriculum_areas', 'key')];
  const { id = '' } = useParams();
  const e = useCurriculumEditor(id);
  const { curriculum } = e;
  const [resourcesSubject, setResourcesSubject] = useState<SubjectRef | null>(null);
  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const semesters = [...new Set(e.subjects.map((s) => s.semester))].sort((a, b) => a - b);
  const pagination = useClientPagination(e.filtered, 12, `${e.search}|${e.semester}|${e.area}`);
  const semesterOptions = [
    { value: 'all', label: 'Todos los semestres' },
    ...[...new Set(e.subjects.map((s) => s.semester))].sort((a, b) => a - b).map((s) => ({ value: String(s), label: `Semestre ${s}` })),
  ];

  if (e.resource.error && !curriculum) {
    return (
      <EmptyState
        title="No se pudo cargar el pensum"
        description={e.resource.error.message}
        action={<Button variant="outline" size="sm" onClick={e.resource.reload}>Reintentar</Button>}
      />
    );
  }

  const columns: Column<Subject>[] = [
    {
      key: 'name',
      header: 'Asignatura',
      render: (s) => (
        <div className="min-w-0">
          <span className="font-semibold text-fg">{s.name}</span>
          {s.isElective && <Badge variant="info" className="ml-2">Electiva</Badge>}
          <span className="block text-xs text-fg-muted tabular-nums">{s.code}</span>
        </div>
      ),
    },
    { key: 'semester', header: 'Sem.', render: (s) => <span className="tabular-nums">{s.semester}</span> },
    { key: 'credits', header: 'Créditos', render: (s) => <span className="tabular-nums">{s.credits}</span> },
    { key: 'area', header: 'Área', hideOnMobile: true, render: (s) => <span className="text-fg-muted">{s.areaLabel}</span> },
    {
      key: 'prerequisites',
      header: 'Prerrequisitos',
      hideOnMobile: true,
      render: (s) => <span className="text-xs text-fg-muted tabular-nums">{s.prerequisites.join(', ') || '—'}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (s) => (
        <Can do={PERMISSIONS.CURRICULA_UPDATE}>
          <div className="flex items-center justify-end gap-1">
            {s.id && (
              <Button
                variant="ghost"
                size="sm"
                className="p-2"
                title="Recursos de estudio"
                onClick={() => setResourcesSubject({ id: s.id!, name: s.name, code: s.code, semester: s.semester, credits: s.credits })}
              >
                <ListVideo className="h-4 w-4" />
              </Button>
            )}
            <Button variant="ghost" size="sm" className="p-2" title="Editar asignatura" onClick={() => e.setEditingSubject(s)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-2 hover:text-rose-600" title="Eliminar asignatura" onClick={() => e.setPendingDelete(s)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </Can>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        backTo={ROUTES.adminCurricula}
        title={curriculum?.name ?? 'Pensum'}
        description={
          curriculum && (
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="tabular-nums">
                {curriculum.code} · {curriculum.year} · {e.subjects.length} asignaturas ·{' '}
                {e.subjects.reduce((acc, s) => acc + s.credits, 0)} créditos
              </span>
              {curriculum.isCurrent ? <Badge variant="success">Vigente</Badge> : <Badge variant="secondary">No vigente</Badge>}
            </span>
          )
        }
        actions={
          curriculum && (
            <Can do={PERMISSIONS.CURRICULA_UPDATE}>
              <Button variant="ghost" size="sm" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => e.setIsEditingInfo(true)}>
                Datos
              </Button>
              <Button variant="outline" size="sm" leftIcon={<FileSpreadsheet className="h-4 w-4" />} onClick={() => e.setIsImporting(true)}>
                Importar Excel
              </Button>
              <Button variant="outline" size="sm" leftIcon={<Lightbulb className="h-4 w-4" />} onClick={() => setIsTipsOpen(true)}>
                Tips por semestre
              </Button>
              <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => e.setIsCreatingSubject(true)}>
                Asignatura
              </Button>
            </Can>
          )
        }
      />

      <DataTable
        columns={columns}
        data={pagination.pageItems}
        rowKey={(s) => s.id ?? s.code}
        isLoading={e.resource.isLoading && !curriculum}
        emptyTitle={e.subjects.length ? 'Ninguna asignatura coincide' : 'Este pensum aún no tiene asignaturas'}
        emptyDescription={e.subjects.length ? 'Prueba con otro filtro.' : 'Añádelas una por una o súbelas todas desde un archivo de Excel.'}
        toolbar={
          <TableToolbar
            search={{ value: e.search, onChange: e.setSearch, placeholder: 'Buscar por nombre o código…' }}
            filters={[
              { key: 'semester', label: 'Semestre', options: semesterOptions, value: e.semester, onChange: e.setSemester },
              { key: 'area', label: 'Área', options: areaOptions, value: e.area, onChange: (area) => e.setArea(area as KnowledgeArea | 'all') },
            ]}
          />
        }
        footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
      />

      {curriculum && (e.isCreatingSubject || e.editingSubject) && (
        <SubjectFormModal subject={e.editingSubject} subjects={e.subjects} onClose={e.closeSubjectForm} onSubmit={e.submitSubject} />
      )}
      {curriculum && e.isEditingInfo && (
        <CurriculumFormModal curriculum={curriculum} onClose={() => e.setIsEditingInfo(false)} onSubmit={e.submitInfo} />
      )}
      {curriculum && e.isImporting && (
        <ImportSubjectsModal
          curriculum={{ ...curriculum, subjectsCount: e.subjects.length }}
          onClose={() => e.setIsImporting(false)}
          onImported={e.onImported}
        />
      )}

      {curriculum && resourcesSubject && (
        <SubjectResourcesModal curriculumId={curriculum.id} subject={resourcesSubject} onClose={() => setResourcesSubject(null)} />
      )}
      {curriculum && isTipsOpen && (
        <SemesterTipsModal curriculumId={curriculum.id} semesters={semesters} onClose={() => setIsTipsOpen(false)} />
      )}

      <ConfirmDialog
        open={e.pendingDelete !== null}
        onClose={() => e.setPendingDelete(null)}
        onConfirm={e.removeSubject}
        isLoading={e.isDeleting}
        title={`Eliminar "${e.pendingDelete?.name}"`}
        message={
          e.pendingDelete?.unlocks.length
            ? `Es prerrequisito de ${e.pendingDelete.unlocks.join(', ')}; se quitará de esas asignaturas.`
            : 'Esta acción no se puede deshacer.'
        }
        confirmLabel="Eliminar asignatura"
      />
    </>
  );
};

export default CurriculumEditor;
