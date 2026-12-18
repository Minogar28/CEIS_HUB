import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/helpers/apiError';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { refreshCatalogs } from '@/hooks/useCatalogs';
import { createCatalogEntry, deleteCatalogEntry, listCatalog, updateCatalogEntry } from '@/services/catalog.service';
import type { CatalogEntry, CatalogPayload, CatalogType } from '@/types/catalogs.types';

const messageOf = (error: unknown, fallback: string) =>
  error instanceof ApiError ? (error.fields?.name ?? error.message) : fallback;

/** Entradas de un catálogo con su uso; cada cambio refresca también el resto del sitio. */
export function useCatalogAdmin(type: CatalogType) {
  const resource = useAsyncResource(() => listCatalog(type), [type]);
  const entries = resource.data ?? [];
  const [busyId, setBusyId] = useState<string | null>(null);

  const { reload } = resource;
  const afterChange = useCallback(async () => {
    reload();
    await refreshCatalogs();
  }, [reload]);

  /** Devuelve el error para mostrarlo junto al campo, o null si salió bien. */
  const create = async (data: CatalogPayload): Promise<string | null> => {
    try {
      const created = await createCatalogEntry(type, data);
      toast.success(`"${created.name}" creada.`);
      await afterChange();
      return null;
    } catch (error) {
      return messageOf(error, 'No se pudo crear.');
    }
  };

  const update = async (entry: CatalogEntry, data: CatalogPayload): Promise<string | null> => {
    setBusyId(entry.id);
    try {
      await updateCatalogEntry(type, entry.id, data);
      if (data.name && data.name !== entry.name && entry.uses) {
        toast.success(`Renombrada; ${entry.uses === 1 ? 'se actualizó 1 registro' : `se actualizaron ${entry.uses} registros`}.`);
      }
      await afterChange();
      return null;
    } catch (error) {
      const message = messageOf(error, 'No se pudo guardar.');
      toast.error(message);
      return message;
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (entry: CatalogEntry) => {
    setBusyId(entry.id);
    try {
      await deleteCatalogEntry(type, entry.id);
      toast.success(`"${entry.name}" eliminada.`);
      await afterChange();
    } catch (error) {
      toast.error(messageOf(error, 'No se pudo eliminar.'));
    } finally {
      setBusyId(null);
    }
  };

  /** Sube o baja una posición intercambiando el orden con la vecina. */
  const move = async (index: number, delta: -1 | 1) => {
    const a = entries[index];
    const b = entries[index + delta];
    if (!a || !b) return;
    setBusyId(a.id);
    try {
      // Órdenes distintos aunque los dos tuvieran el mismo
      const [orderA, orderB] = a.order === b.order ? [b.order + delta, a.order] : [b.order, a.order];
      await Promise.all([updateCatalogEntry(type, a.id, { order: Math.max(0, orderA) }), updateCatalogEntry(type, b.id, { order: Math.max(0, orderB) })]);
      await afterChange();
    } catch (error) {
      toast.error(messageOf(error, 'No se pudo reordenar.'));
    } finally {
      setBusyId(null);
    }
  };

  return { entries, isLoading: resource.isLoading && !resource.data, error: resource.error, reload: resource.reload, busyId, create, update, remove, move };
}
