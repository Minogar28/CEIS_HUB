import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Download,
  Eye,
  File,
  FileSpreadsheet,
  FileText,
  FolderPlus,
  Folder as FolderIcon,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { FileDropzone } from '@/components/ui/FileDropzone';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Can } from '@/components/auth/Can';
import { usePermissions } from '@/hooks/usePermissions';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import {
  createFolder,
  deleteDocument,
  downloadDocument,
  listFolder,
  searchDocuments,
  uploadDocument,
} from '@/services/documentService';
import { PERMISSIONS } from '@/lib/permissions';
import { cn, formatBytes, formatDate } from '@/lib/utils';
import { ApiError } from '@/lib/apiError';
import {
  ACCEPT_ATTRIBUTE,
  ACCEPTED_MIME_TYPES,
  DOCUMENT_CATEGORIES,
  MAX_UPLOAD_BYTES,
  type DocumentCategory,
  type DriveBreadcrumb,
  type DriveItem,
  type UploadTask,
} from '@/types/document.types';

function itemIcon(item: DriveItem) {
  if (item.kind === 'folder') return <FolderIcon className="w-5 h-5" />;
  const mime = item.mimeType ?? '';
  if (mime.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime === 'text/csv') {
    return <FileSpreadsheet className="w-5 h-5" />;
  }
  if (mime === 'application/pdf' || mime.includes('word')) return <FileText className="w-5 h-5" />;
  return <File className="w-5 h-5" />;
}

const isPreviewable = (item: DriveItem) =>
  Boolean(item.previewUrl) &&
  (item.mimeType?.startsWith('image/') || item.mimeType === 'application/pdf');

export const DocumentManager: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canUpload = hasPermission(PERMISSIONS.DOCUMENTS_UPLOAD);

  const [folderId, setFolderId] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const folder = useAsyncResource(() => listFolder(folderId), [folderId]);
  const breadcrumbs: DriveBreadcrumb[] = folder.data?.breadcrumbs ?? [];
  const items: DriveItem[] = folder.data?.items ?? [];
  const isLoading = folder.isLoading;

  // La búsqueda recorre todo el árbol; el término se estabiliza antes de consultar
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const search = useAsyncResource(
    () => (debouncedTerm ? searchDocuments(debouncedTerm) : Promise.resolve(null)),
    [debouncedTerm]
  );
  const searchResults = debouncedTerm ? search.data : null;

  const [uploads, setUploads] = useState<UploadTask[]>([]);
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>('General');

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

  const handleUpload = async (files: File[]) => {
    const tasks: UploadTask[] = files.map((file) => ({
      id: `${file.name}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fileName: file.name,
      size: file.size,
      progress: 0,
      status: 'pending',
    }));
    setUploads((prev) => [...prev, ...tasks]);

    // Secuencial: mantiene legible el progreso y no satura al backend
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
        patch({
          status: 'error',
          error: error instanceof ApiError ? error.message : 'Error al subir',
        });
      }
    }

    folder.reload();
    toast.success('Subida finalizada');
  };

  const handleCreateFolder = async () => {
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

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteDocument(pendingDelete.id);
      toast.success(`"${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      folder.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = async (item: DriveItem) => {
    try {
      await downloadDocument(item);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo descargar el archivo');
    }
  };

  const visibleItems = searchResults ?? items;
  const activeUploads = uploads.filter((u) => u.status !== 'done');

  const itemActions = (item: DriveItem) => (
    <div className="flex items-center gap-1">
      {isPreviewable(item) && (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setPreview(item);
          }}
          title="Previsualizar"
          className="p-2"
        >
          <Eye className="w-4 h-4" />
        </Button>
      )}
      {item.kind === 'file' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleDownload(item);
          }}
          title="Descargar"
          className="p-2"
        >
          <Download className="w-4 h-4" />
        </Button>
      )}
      <Can do={PERMISSIONS.DOCUMENTS_DELETE}>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setPendingDelete(item);
          }}
          title="Eliminar"
          className="p-2 hover:text-rose-600"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </Can>
    </div>
  );

  const openItem = (item: DriveItem) => {
    if (item.kind === 'folder') {
      setSearchTerm('');
      setFolderId(item.id);
    } else if (isPreviewable(item)) {
      setPreview(item);
    }
  };

  return (
    <>
      <PageHeader
        title="Gestión documental"
        description="Archivos del consejo alojados en el Drive institucional del CEIS."
        actions={
          <Can do={PERMISSIONS.DOCUMENTS_UPLOAD}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<FolderPlus className="w-4 h-4" />}
              onClick={() => setNewFolderOpen(true)}
            >
              Nueva carpeta
            </Button>
          </Can>
        }
      />

      {/* Migas de pan */}
      <nav className="flex items-center gap-1 flex-wrap text-sm mb-4" aria-label="Ruta actual">
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.id ?? 'root'}>
            {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-fg-subtle" />}
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setFolderId(crumb.id);
              }}
              disabled={index === breadcrumbs.length - 1}
              className={cn(
                'px-2 py-1 rounded-lg transition-colors',
                index === breadcrumbs.length - 1
                  ? 'font-semibold text-fg'
                  : 'text-fg-muted hover:text-fg hover:bg-surface-3 cursor-pointer'
              )}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </nav>

      {canUpload && (
        <div className="mb-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <Select
              label="Categoría de los archivos que subas"
              options={DOCUMENT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
              className="sm:w-64"
            />
          </div>

          <FileDropzone
            onFiles={handleUpload}
            accept={ACCEPT_ATTRIBUTE}
            acceptedMimeTypes={ACCEPTED_MIME_TYPES}
            maxSizeBytes={MAX_UPLOAD_BYTES}
            onRejected={(rejected, reason) => {
              if (reason === 'size') {
                toast.error(
                  `${rejected.length} archivo(s) superan el máximo de ${formatBytes(MAX_UPLOAD_BYTES)}`
                );
              } else if (reason === 'type') {
                toast.error(
                  `${rejected.length} archivo(s) tienen un formato no permitido. Consulta los formatos admitidos.`
                );
              }
            }}
            hint={`PDF, Office, imágenes, TXT, CSV o ZIP · máximo ${formatBytes(MAX_UPLOAD_BYTES)} por archivo`}
          />

          {activeUploads.length > 0 && (
            <div className="bg-surface border border-border rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                  Subidas en curso
                </h3>
                <button
                  type="button"
                  onClick={() => setUploads([])}
                  className="text-xs text-fg-muted hover:text-fg cursor-pointer"
                >
                  Limpiar
                </button>
              </div>
              {activeUploads.map((task) => (
                <div key={task.id}>
                  <div className="flex items-center justify-between gap-3 text-xs mb-1">
                    <span className="truncate text-fg">{task.fileName}</span>
                    <span className="shrink-0 text-fg-muted tabular-nums">
                      {task.status === 'error' ? task.error : `${task.progress}%`}
                    </span>
                  </div>
                  <ProgressBar
                    value={task.progress}
                    variant={task.status === 'error' ? 'danger' : 'primary'}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Barra de herramientas */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <Input
          placeholder="Buscar en todos los documentos…"
          leftIcon={<Search className="w-4 h-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          rightIcon={
            searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="hover:text-fg cursor-pointer"
                title="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            ) : undefined
          }
          className="sm:max-w-md"
        />
        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-3 self-start">
          <button
            type="button"
            onClick={() => setView('grid')}
            aria-label="Vista de cuadrícula"
            className={cn(
              'p-1.5 rounded-lg transition-colors cursor-pointer',
              view === 'grid' ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
            )}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-label="Vista de lista"
            className={cn(
              'p-1.5 rounded-lg transition-colors cursor-pointer',
              view === 'list' ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
            )}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {searchResults && (
        <p className="text-xs text-fg-muted mb-3">
          {searchResults.length} resultado(s) para «{searchTerm}» en todo el repositorio.
        </p>
      )}

      {/* Contenido */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl">
          <EmptyState
            icon={<FolderIcon className="w-6 h-6" />}
            title={searchResults ? 'Sin coincidencias' : 'Esta carpeta está vacía'}
            description={
              searchResults
                ? 'Prueba con otro término de búsqueda.'
                : canUpload
                  ? 'Arrastra archivos a la zona de carga para empezar.'
                  : 'Aún no hay documentos publicados aquí.'
            }
          />
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              onClick={() => openItem(item)}
              className={cn(
                'group bg-surface border border-border rounded-2xl p-4 transition-all',
                item.kind === 'folder' || isPreviewable(item)
                  ? 'cursor-pointer hover:border-ceis-primary/40 hover:shadow-md'
                  : ''
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    item.kind === 'folder'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      : 'bg-ceis-primary/10 text-ceis-primary'
                  )}
                >
                  {itemIcon(item)}
                </div>
                <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  {itemActions(item)}
                </div>
              </div>
              <p className="text-sm font-medium text-fg line-clamp-2 break-words" title={item.name}>
                {item.name}
              </p>
              <p className="text-xs text-fg-muted mt-1">
                {item.kind === 'folder' ? 'Carpeta' : formatBytes(item.size ?? 0)}
              </p>
              {item.category && (
                <Badge variant="secondary" className="mt-2">
                  {item.category}
                </Badge>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              onClick={() => openItem(item)}
              className={cn(
                'flex items-center gap-3 px-4 py-3 transition-colors',
                item.kind === 'folder' || isPreviewable(item)
                  ? 'cursor-pointer hover:bg-surface-2'
                  : ''
              )}
            >
              <div
                className={cn(
                  'shrink-0 w-9 h-9 rounded-xl flex items-center justify-center',
                  item.kind === 'folder'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'bg-ceis-primary/10 text-ceis-primary'
                )}
              >
                {itemIcon(item)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-fg truncate">{item.name}</p>
                <p className="text-xs text-fg-muted">
                  {item.kind === 'folder' ? 'Carpeta' : formatBytes(item.size ?? 0)} ·{' '}
                  {formatDate(item.updatedAt)}
                </p>
              </div>
              {item.category && (
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {item.category}
                </Badge>
              )}
              {itemActions(item)}
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-fg-muted bg-surface-3 rounded-xl p-3.5 leading-relaxed">
        <strong className="text-fg">Cómo se conecta con Google:</strong> el backend usa una cuenta de
        servicio con acceso a la carpeta compartida del consejo. El navegador nunca recibe
        credenciales de Google ni el identificador de la carpeta raíz.
      </p>

      {/* Nueva carpeta */}
      <Modal
        open={newFolderOpen}
        onClose={() => setNewFolderOpen(false)}
        size="sm"
        dismissible={!isCreatingFolder}
        title="Nueva carpeta"
        description={`Se creará dentro de "${breadcrumbs[breadcrumbs.length - 1]?.name ?? 'la raíz'}"`}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNewFolderOpen(false)}
              disabled={isCreatingFolder}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCreateFolder}
              isLoading={isCreatingFolder}
              disabled={newFolderName.trim().length === 0}
            >
              Crear carpeta
            </Button>
          </>
        }
      >
        <Input
          label="Nombre de la carpeta"
          placeholder="Actas 2026"
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.target.value)}
          autoFocus
        />
      </Modal>

      {/* Previsualización */}
      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        size="xl"
        title={preview?.name}
        description={preview ? `${formatBytes(preview.size ?? 0)} · ${preview.mimeType}` : undefined}
        footer={
          preview && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => handleDownload(preview)}
            >
              Descargar
            </Button>
          )
        }
      >
        {preview?.mimeType?.startsWith('image/') ? (
          <img
            src={preview.previewUrl}
            alt={preview.name}
            className="w-full rounded-xl border border-border"
          />
        ) : (
          <iframe
            src={preview?.previewUrl}
            title={preview?.name}
            className="w-full h-[65vh] rounded-xl border border-border bg-surface-2"
          />
        )}
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.name}"`}
        message={
          pendingDelete?.kind === 'folder'
            ? 'Se eliminarán también todos los archivos y subcarpetas que contiene. Esta acción no se puede deshacer.'
            : 'El archivo se eliminará del Drive del consejo. Esta acción no se puede deshacer.'
        }
        confirmLabel="Eliminar"
      />
    </>
  );
};

export default DocumentManager;
