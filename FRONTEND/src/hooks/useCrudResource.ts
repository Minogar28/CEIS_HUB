import { useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/helpers/apiError';

export interface CrudResourceOptions<T> {
  /** Llama al backend para eliminar. */
  destroy: (item: T) => Promise<unknown>;
  /** Tras eliminar: recargar la lista, etc. */
  onDeleted: (item: T) => void;
  deletedMessage: (item: T) => string;
  deleteErrorMessage: string;
}

/** Estado común de las páginas de administración: crear, editar y confirmar la eliminación. */
export function useCrudResource<T>({ destroy, onDeleted, deletedMessage, deleteErrorMessage }: CrudResourceOptions<T>) {
  const [editing, setEditing] = useState<T | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await destroy(pendingDelete);
      toast.success(deletedMessage(pendingDelete));
      setPendingDelete(null);
      onDeleted(pendingDelete);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : deleteErrorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  return { editing, setEditing, isCreating, setIsCreating, closeForm, pendingDelete, setPendingDelete, isDeleting, remove };
}
