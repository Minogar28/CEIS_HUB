import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarRange, Pencil, Trash2 } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { PERMISSIONS } from '@/helpers/permissions';
import { PageHeader } from '@/layouts/PageHeader';
import { ROUTES } from '@/routes/routes';
import { DeletePeriodDialog } from './components/DeletePeriodDialog';
import { MembersSection } from './components/MembersSection';
import { PeriodFormModal } from './components/PeriodFormModal';
import { RepresentativesSection } from './components/RepresentativesSection';
import { periodDates } from './helpers/period';
import { useBoardPeriods } from './hooks/useBoardPeriods';

/** Un periodo por dentro: su junta directiva y sus representantes por semestre. */
export const BoardPeriodDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const p = useBoardPeriods({ onDeleted: () => navigate(ROUTES.adminCeisBoard, { replace: true }) });
  const period = p.periods.find((item) => item.id === id);

  if (!period) {
    if (p.isLoading) {
      return (
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      );
    }
    return (
      <EmptyState
        icon={<CalendarRange className="h-6 w-6" />}
        title={p.error ? 'No pudimos cargar el periodo' : 'Este periodo no existe'}
        description={p.error?.message ?? 'Puede que alguien lo haya eliminado.'}
        action={
          <Link to={ROUTES.adminCeisBoard} className="text-sm font-semibold text-ceis-primary underline underline-offset-4">
            Ver todos los periodos
          </Link>
        }
      />
    );
  }

  return (
    <>
      <PageHeader
        backTo={ROUTES.adminCeisBoard}
        title={`Periodo ${period.name}`}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tabular-nums">{periodDates(period)}</span>
            {period.isCurrent ? <Badge variant="success">Vigente</Badge> : <span>No se muestra en la página pública</span>}
          </span>
        }
        actions={
          <>
            <Can do={PERMISSIONS.CEIS_MEMBERS_UPDATE}>
              <Button variant="outline" size="sm" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => p.setEditing(period)}>
                Editar periodo
              </Button>
            </Can>
            <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
              <Button variant="ghost" size="sm" className="hover:text-rose-600" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => p.setPendingDelete(period)}>
                Eliminar
              </Button>
            </Can>
          </>
        }
      />

      <div className="space-y-10">
        <MembersSection key={`m${period.id}`} periodId={period.id} />
        <RepresentativesSection key={`r${period.id}`} periodId={period.id} />
      </div>

      {p.editing && <PeriodFormModal period={p.editing} onClose={p.closeForm} onSubmit={p.submit} />}
      <DeletePeriodDialog crud={p} />
    </>
  );
};

export default BoardPeriodDetail;
