import React from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { useBoardPeriods } from '../hooks/useBoardPeriods';

export const DeletePeriodDialog: React.FC<{ crud: ReturnType<typeof useBoardPeriods> }> = ({ crud }) => (
  <ConfirmDialog
    open={crud.pendingDelete !== null}
    onClose={() => crud.setPendingDelete(null)}
    onConfirm={crud.remove}
    isLoading={crud.isDeleting}
    title={`Eliminar el periodo ${crud.pendingDelete?.name ?? ''}`}
    message="Se eliminarán también su junta directiva y sus representantes. Esta acción no se puede deshacer."
    confirmLabel="Eliminar periodo"
  />
);
