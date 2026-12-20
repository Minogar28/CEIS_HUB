import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { usePermissions } from '@/hooks/usePermissions';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useStoredChoice } from '@/hooks/useStoredChoice';
import {
  createFolder,
  deleteDocument,
  downloadDocument,
  listFolder,
  searchDocuments,
  updateDocument,
  uploadDocument,
} from '@/services/document.service';
import { PERMISSIONS } from '@/helpers/permissions';
import { ApiError } from '@/helpers/apiError';
import type { DocumentCategory, DriveItem, UploadTask } from '@/types/documents.types';
import { filterItems, isPreviewable } from '../helpers/documents';

const VIEWS = ['grid', 'list'] as const;
const PAGE_SIZE = 12;

/** Estado + operaciones del gestor documental (navegación, búsqueda, subidas, CRUD). */
export function useDocuments() {
  const { hasPermission } = usePermissions();
  const canUpload = hasPermission(PERMISSIONS.DOCUMENTS_UPLOAD);

  const [folderId, setFolderId] = useState<string | null>(null);
  const [view, setView] = useStoredChoice('ceis_view_documents', VIEWS, 'grid');
  const [kind, setKind] = useState('all');
  const [category, setCategory] = useState('all');
  const [visibility, setVisibility] = useState('all');

  const folder = useAsyncResource(() => listFolder(folderId), [folderId]);
  const breadcrumbs = folder.data?.breadcrumbs ?? [];
  const items = folder.data?.items ?? [];

  // La búsqueda recorre todo el árbol; el término se estabiliza antes de consultar
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const search = useAsyncResource(
    () => (debouncedTerm ? searchDocuments(debouncedTerm) : Promise.resolve(null)),
    [debouncedTerm]
  );
  const searchResults = debouncedTerm ? search.data : null;

  const [uploads, setUploads] = useState<UploadTask[]>([]);
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>(''); // '' = sin categoría

  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const [preview, setPreview] = useState<DriveItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DriveItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const failure = folder.error ?? search.error;
    if (failure) toast.error(failure.message);
  }, [folder.error, search.error]);

  const uploadFiles = async (files: File[]) => {
    const tasks: UploadTask[] = files.map((file) => ({
      id: `${file.name}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fileName: file.name,
      size: file.size,
      progress: 0,
      status: 'pending',
    }));
    setUploads((prev) => [...prev, ...tasks]);

    // Secuencial: mantiene legible el progreso y no satura al backend
    let failed = 0;
    let lastError = '';
    for (let i = 0; i < files.length; i++) {
      const task = tasks[i];
      const patch = (changes: Partial<UploadTask>) =>
        setUploads((prev) => prev.map((u) => (u.id === task.id ? { ...u, ...changes } : u)));

      patch({ status: 'uploading' });
      try {
        await uploadDocument(
          { file: files[i], parentId: folderId, category: uploadCategory },
          (percent) => patch({ progress: percent })
        );
        patch({ status: 'done', progress: 100 });
      } catch (error) {
        failed += 1;
        lastError = error instanceof ApiError ? error.message : 'Error al subir';
        patch({ status: 'error', error: lastError });
      }
    }

    folder.reload();
    // El aviso verde solo si todo subió; si algo falló se dice cuántos y por qué (el detalle queda en la lista)
    const succeeded = files.length - failed;
    const label = (n: number) => (n === 1 ? '1 archivo' : `${n} archivos`);
    if (!failed) toast.success(files.length === 1 ? 'Archivo subido' : `${label(files.length)} subidos`);
    else if (!succeeded) toast.error(files.length === 1 ? `No se pudo subir el archivo: ${lastError}` : `No se pudo subir ninguno de los ${files.length} archivos`);
    else toast.warning(`Se subieron ${label(succeeded)}; ${failed === 1 ? 'falló 1' : `fallaron ${failed}`}. Revisa la lista de subidas.`);
  };

  const submitFolder = async () => {
    setIsCreatingFolder(true);
    try {
      await createFolder({ name: newFolderName, parentId: folderId });
      toast.success(`Carpeta "${newFolderName}" creada`);
      setNewFolderOpen(false);
      setNewFolderName('');
      folder.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo crear la carpeta');
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteDocument(pendingDelete.id);
      toast.success(`"${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar');
    } finally {
      setIsDeleting(false);
    }
  };

  const download = async (item: DriveItem) => {
    try {
      await downloadDocument(item);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo descargar el archivo');
    }
  };

  const navigateTo = (id: string | null) => {
    setSearchTerm('');
    setFolderId(id);
  };

  const openItem = (item: DriveItem) => {
    if (item.kind === 'folder') {
      navigateTo(item.id);
    } else if (isPreviewable(item)) {
      setPreview(item);
    }
  };

  const reload = () => {
    folder.reload();
    if (debouncedTerm) search.reload();
  };

  const togglePublic = async (item: DriveItem) => {
    try {
      await updateDocument(item.id, { isPublic: !item.isPublic });
      toast.success(item.isPublic ? `"${item.name}" ya no está en el sitio` : `"${item.name}" publicado en "Sobre el CEIS"`);
      reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo cambiar la visibilidad');
    }
  };

  const source = searchResults ?? items;
  const filtered = filterItems(source, { kind, category, visibility });
  const pagination = useClientPagination(filtered, PAGE_SIZE, [folderId, debouncedTerm, kind, category, visibility].join('|'));
  const activeUploads = uploads.filter((u) => u.status !== 'done');
  const currentFolderName = breadcrumbs[breadcrumbs.length - 1]?.name ?? 'la raíz';

  return {
    canUpload,
    view,
    setView,
    breadcrumbs,
    isLoading: folder.isLoading,
    searchTerm,
    setSearchTerm,
    searchResults,
    uploads,
    setUploads,
    activeUploads,
    uploadCategory,
    setUploadCategory,
    newFolderOpen,
    setNewFolderOpen,
    newFolderName,
    setNewFolderName,
    isCreatingFolder,
    preview,
    setPreview,
    pendingDelete,
    setPendingDelete,
    isDeleting,
    pagination,
    hasItems: source.length > 0,
    kind,
    setKind,
    category,
    setCategory,
    visibility,
    setVisibility,
    togglePublic,
    currentFolderName,
    uploadFiles,
    submitFolder,
    remove,
    download,
    navigateTo,
    openItem,
  };
}
