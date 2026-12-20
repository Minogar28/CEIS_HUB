import { useState } from 'react';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { usePermissions } from '@/hooks/usePermissions';
import {
  listApplications,
  reviewApplication,
  type ListApplicationsParams,
} from '@/services/seedbed.service';
import { PERMISSIONS } from '@/helpers/permissions';
import { ApiError } from '@/helpers/apiError';
import type { SeedbedApplication } from '@/types/seedbeds.types';

/** Listado paginado + aprobación/rechazo de postulaciones a semilleros. */
export function useApplications() {
  const { hasPermission } = usePermissions();
  // Con acceso global ve postulaciones de todos los semilleros; con solo
  // seedbeds.manage_own, el propio servicio ya le devuelve únicamente las
  // del semillero que tutora (ver seedbedsMock.listApplications).
  const hasGlobalAccess = hasPermission(PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS);

  const list = usePaginatedList<SeedbedApplication, ListApplicationsParams>(listApplications, {
    sortBy: 'createdAt',
    sortDir: 'desc',
    status: 'pendiente',
  });

  const [pending, setPending] = useState<{
    application: SeedbedApplication;
    action: 'aprobada' | 'rechazada';
  } | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const review = async () => {
    if (!pending) return;
    setIsReviewing(true);
    try {
      await reviewApplication(pending.application.id, pending.action);
      toast.success(
        pending.action === 'aprobada'
          ? `${pending.application.applicantName} fue admitido en el semillero`
          : 'Postulación rechazada'
      );
      setPending(null);
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo revisar la postulación');
      // Otra persona la revisó a la vez: se recarga para mostrar el estado real
      if (error instanceof ApiError && error.code === 'APPLICATION_REVIEWED') {
        setPending(null);
        list.refresh();
      }
    } finally {
      setIsReviewing(false);
    }
  };

  return { hasGlobalAccess, list, pending, setPending, isReviewing, review };
}
