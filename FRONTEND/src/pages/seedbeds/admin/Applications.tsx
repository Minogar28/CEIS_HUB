import React from 'react';
import { Check, Search, X } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { formatDate } from '@/helpers/utils';
import type { ApplicationStatus, SeedbedApplication } from '@/types/seedbeds.types';
import { useApplications } from '../hooks/useApplications';
import { APPLICATION_STATUS_META, APPLICATION_STATUS_OPTIONS } from '../helpers/seedbeds';

export const Applications: React.FC = () => {
  const { hasGlobalAccess, list, pending, setPending, isReviewing, review } = useApplications();

  const columns: Column<SeedbedApplication>[] = [
    {
      key: 'applicantName',
      header: 'Postulante',
      sortable: true,
      render: (application) => (
        <div className="min-w-0">
          <p className="font-semibold text-fg truncate">{application.applicantName}</p>
          <p className="text-xs text-fg-muted truncate">
            {application.studentCode} · Semestre {application.semester}
          </p>
        </div>
      ),
    },
    {
      key: 'seedbedName',
      header: 'Semillero',
      sortable: true,
      hideOnMobile: true,
      render: (application) => (
        <span className="text-sm text-fg-muted line-clamp-2 max-w-xs">
          {application.seedbedName}
        </span>
      ),
    },
    {
      key: 'motivation',
      header: 'Motivación',
      hideOnMobile: true,
      render: (application) => (
        <p className="text-xs text-fg-muted line-clamp-2 max-w-sm" title={application.motivation}>
          {application.motivation}
        </p>
      ),
    },
    {
      key: 'createdAt',
      header: 'Fecha',
      sortable: true,
      hideOnMobile: true,
      render: (application) => (
        <span className="text-xs text-fg-muted">{formatDate(application.createdAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (application) => (
        <Badge variant={APPLICATION_STATUS_META[application.status].variant}>
          {APPLICATION_STATUS_META[application.status].label}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (application) =>
        application.status === 'pendiente' ? (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPending({ application, action: 'aprobada' })}
              title="Aprobar postulación"
              className="p-2 hover:text-emerald-600"
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPending({ application, action: 'rechazada' })}
              title="Rechazar postulación"
              className="p-2 hover:text-rose-600"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span className="text-xs text-fg-subtle">
            {application.reviewedAt ? formatDate(application.reviewedAt) : 'Revisada'}
          </span>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Postulaciones"
        description={
          hasGlobalAccess
            ? 'Solicitudes de estudiantes para ingresar a los semilleros de investigación.'
            : 'Solicitudes de estudiantes para ingresar a tu semillero.'
        }
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(application) => application.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin postulaciones"
        emptyDescription="Cuando un estudiante se postule desde el sitio público, aparecerá aquí."
        toolbar={
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por nombre, correo o código…"
              leftIcon={<Search className="w-4 h-4" />}
              defaultValue={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
              className="sm:max-w-xs"
            />
            <Select
              options={APPLICATION_STATUS_OPTIONS}
              value={list.params.status ?? 'pendiente'}
              onChange={(e) =>
                list.setParams({ status: e.target.value as ApplicationStatus | 'all' })
              }
              className="sm:w-48"
            />
          </div>
        }
        footer={
          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onPageChange={list.setPage}
          />
        }
      />

      <ConfirmDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={review}
        isLoading={isReviewing}
        variant={pending?.action === 'aprobada' ? 'primary' : 'danger'}
        title={pending?.action === 'aprobada' ? 'Aprobar postulación' : 'Rechazar postulación'}
        message={
          pending?.action === 'aprobada' ? (
            <>
              <strong>{pending?.application.applicantName}</strong> quedará registrado como
              integrante de {pending?.application.seedbedName}.
            </>
          ) : (
            <>
              Se rechazará la postulación de <strong>{pending?.application.applicantName}</strong>.
              El estudiante podrá volver a postularse más adelante.
            </>
          )
        }
        confirmLabel={pending?.action === 'aprobada' ? 'Aprobar' : 'Rechazar'}
      />
    </>
  );
};

export default Applications;
