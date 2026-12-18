import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, ExternalLink, Lock, Pencil, Plus, RefreshCw, Send, Trash2, Unlock } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { formatDate } from '@/helpers/utils';
import { ROUTES } from '@/routes/routes';
import type { FormDefinition, FormStatus } from '@/types/forms.types';
import { useForms } from './hooks/useForms';
import { FORM_STATUS_FILTER, FORM_STATUS_META } from './helpers/forms';
import { FormEditorModal } from './components/FormEditorModal';

const IconButton: React.FC<{ label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode; danger?: boolean }> = ({
  label,
  onClick,
  disabled,
  children,
  danger,
}) => (
  <Button
    variant="ghost"
    size="sm"
    className={danger ? 'p-2 hover:text-rose-600' : 'p-2'}
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </Button>
);

export const FormsPage: React.FC = () => {
  const { list, can, editing, setEditing, deleting, setDeleting, working, save, remove, copyLink, publish, close, reopen, syncResponses } =
    useForms();

  const columns: Column<FormDefinition>[] = [
    {
      key: 'title',
      header: 'Formulario',
      sortable: true,
      render: (f) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-fg">{f.title}</p>
          <p className="text-xs text-fg-muted">
            {f.questions.length === 1 ? '1 pregunta' : `${f.questions.length} preguntas`}
            {f.showOnSite && ' · visible en el sitio'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (f) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={FORM_STATUS_META[f.status].variant}>{FORM_STATUS_META[f.status].label}</Badge>
          {f.hasUnpublishedChanges && <Badge variant="info">Cambios sin publicar</Badge>}
        </div>
      ),
    },
    {
      key: 'responses',
      header: 'Respuestas',
      sortable: true,
      hideOnMobile: true,
      render: (f) => <span className="tabular-nums text-fg">{f.googleFormId ? f.responses : '—'}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Actualizado',
      sortable: true,
      hideOnMobile: true,
      render: (f) => <span className="text-xs text-fg-muted">{formatDate(f.updatedAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px whitespace-nowrap',
      render: (f) => {
        const busy = working === f.id;
        return (
          <div className="flex justify-end gap-0.5">
            {can.update && (
              <IconButton label={`Editar «${f.title}»`} onClick={() => setEditing(f)}>
                <Pencil className="h-4 w-4" />
              </IconButton>
            )}
            {can.publish && (f.status === 'borrador' || f.hasUnpublishedChanges) && (
              <IconButton label="Publicar en Google Forms" disabled={busy} onClick={() => publish(f)}>
                <Send className="h-4 w-4" />
              </IconButton>
            )}
            {f.responderUrl && (
              <>
                <IconButton label="Copiar enlace para responder" onClick={() => copyLink(f)}>
                  <Copy className="h-4 w-4" />
                </IconButton>
                <a
                  href={f.editUrl ?? f.responderUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Abrir en Google Forms"
                  aria-label="Abrir en Google Forms"
                  className="inline-flex items-center rounded-lg p-2 text-fg-muted transition-colors hover:bg-surface-3 hover:text-fg"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <IconButton label="Actualizar respuestas" disabled={busy} onClick={() => syncResponses(f)}>
                  <RefreshCw className={busy ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
                </IconButton>
              </>
            )}
            {can.publish && f.status === 'publicado' && (
              <IconButton label="Cerrar (dejar de aceptar respuestas)" disabled={busy} onClick={() => close(f)}>
                <Lock className="h-4 w-4" />
              </IconButton>
            )}
            {can.publish && f.status === 'cerrado' && (
              <IconButton label="Reabrir" disabled={busy} onClick={() => reopen(f)}>
                <Unlock className="h-4 w-4" />
              </IconButton>
            )}
            {can.remove && (
              <IconButton label={`Eliminar «${f.title}»`} danger onClick={() => setDeleting(f)}>
                <Trash2 className="h-4 w-4" />
              </IconButton>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader
        title="Formularios"
        description={
          <>
            Arma encuestas e inscripciones y publícalas en Google Forms con la cuenta conectada en{' '}
            <Link to={`${ROUTES.adminSettings}#google`} className="font-medium text-ceis-primary hover:underline">
              Configuración
            </Link>
            .
          </>
        }
        actions={
          can.create ? (
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setEditing('new')}>
              Nuevo formulario
            </Button>
          ) : null
        }
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(f) => f.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin formularios"
        emptyDescription="Crea el primero con «Nuevo formulario»."
        toolbar={
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por título…' }}
            filters={[
              {
                key: 'status',
                label: 'Estado',
                options: FORM_STATUS_FILTER,
                value: list.params.status ?? 'all',
                onChange: (status) => list.setParams({ status: status as FormStatus | 'all' }),
              },
            ]}
          />
        }
        footer={<Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />}
      />

      {editing && (
        <FormEditorModal
          form={editing === 'new' ? null : editing}
          canPublish={can.publish}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Eliminar formulario"
        message={
          deleting?.googleFormId
            ? `«${deleting.title}» desaparece del panel. El formulario de Google y sus respuestas siguen en tu cuenta.`
            : `«${deleting?.title ?? ''}» se eliminará.`
        }
        confirmLabel="Eliminar"
      />
    </>
  );
};

export default FormsPage;
