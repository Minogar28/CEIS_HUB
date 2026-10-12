import React from 'react';
import {
  ChevronRight,
  Download,
  Eye,
  FolderPlus,
  Folder as FolderIcon,
  LayoutGrid,
  List,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/PageHeader';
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
import { PERMISSIONS } from '@/helpers/permissions';
import { cn, formatBytes, formatDate } from '@/helpers/utils';
import {
  ACCEPT_ATTRIBUTE,
  ACCEPTED_MIME_TYPES,
  DOCUMENT_CATEGORIES,
  MAX_UPLOAD_BYTES,
  type DocumentCategory,
  type DriveItem,
} from '@/types/documents.types';
import { useDocuments } from './hooks/useDocuments';
import { isPreviewable, itemIcon } from './helpers/documents';

export const DocumentManager: React.FC = () => {
  const doc = useDocuments();

  const itemActions = (item: DriveItem) => (
    <div className="flex items-center gap-1">
      {isPreviewable(item) && (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            doc.setPreview(item);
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
            doc.download(item);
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
            doc.setPendingDelete(item);
          }}
          title="Eliminar"
          className="p-2 hover:text-rose-600"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </Can>
    </div>
  );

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
              onClick={() => doc.setNewFolderOpen(true)}
            >
              Nueva carpeta
            </Button>
          </Can>
        }
      />

      {/* Migas de pan */}
      <nav className="flex items-center gap-1 flex-wrap text-sm mb-4" aria-label="Ruta actual">
        {doc.breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.id ?? 'root'}>
            {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-fg-subtle" />}
            <button
              type="button"
              onClick={() => doc.navigateTo(crumb.id)}
              disabled={index === doc.breadcrumbs.length - 1}
              className={cn(
                'px-2 py-1 rounded-lg transition-colors',
                index === doc.breadcrumbs.length - 1
                  ? 'font-semibold text-fg'
                  : 'text-fg-muted hover:text-fg hover:bg-surface-3 cursor-pointer'
              )}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </nav>

      {doc.canUpload && (
        <div className="mb-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <Select
              label="Categoría de los archivos que subas"
              options={DOCUMENT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={doc.uploadCategory}
              onChange={(e) => doc.setUploadCategory(e.target.value as DocumentCategory)}
              className="sm:w-64"
            />
          </div>

          <FileDropzone
            onFiles={doc.uploadFiles}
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

          {doc.activeUploads.length > 0 && (
            <div className="bg-surface border border-border rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                  Subidas en curso
                </h3>
                <button
                  type="button"
                  onClick={() => doc.setUploads([])}
                  className="text-xs text-fg-muted hover:text-fg cursor-pointer"
                >
                  Limpiar
                </button>
              </div>
              {doc.activeUploads.map((task) => (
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
          value={doc.searchTerm}
          onChange={(e) => doc.setSearchTerm(e.target.value)}
          rightIcon={
            doc.searchTerm ? (
              <button
                type="button"
                onClick={() => doc.setSearchTerm('')}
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
            onClick={() => doc.setView('grid')}
            aria-label="Vista de cuadrícula"
            className={cn(
              'p-1.5 rounded-lg transition-colors cursor-pointer',
              doc.view === 'grid' ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
            )}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => doc.setView('list')}
            aria-label="Vista de lista"
            className={cn(
              'p-1.5 rounded-lg transition-colors cursor-pointer',
              doc.view === 'list' ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
            )}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {doc.searchResults && (
        <p className="text-xs text-fg-muted mb-3">
          {doc.searchResults.length} resultado(s) para «{doc.searchTerm}» en todo el repositorio.
        </p>
      )}

      {/* Contenido */}
      {doc.isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : doc.visibleItems.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl">
          <EmptyState
            icon={<FolderIcon className="w-6 h-6" />}
            title={doc.searchResults ? 'Sin coincidencias' : 'Esta carpeta está vacía'}
            description={
              doc.searchResults
                ? 'Prueba con otro término de búsqueda.'
                : doc.canUpload
                  ? 'Arrastra archivos a la zona de carga para empezar.'
                  : 'Aún no hay documentos publicados aquí.'
            }
          />
        </div>
      ) : doc.view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {doc.visibleItems.map((item) => (
            <div
              key={item.id}
              onClick={() => doc.openItem(item)}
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
          {doc.visibleItems.map((item) => (
            <div
              key={item.id}
              onClick={() => doc.openItem(item)}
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
        open={doc.newFolderOpen}
        onClose={() => doc.setNewFolderOpen(false)}
        size="sm"
        dismissible={!doc.isCreatingFolder}
        title="Nueva carpeta"
        description={`Se creará dentro de "${doc.currentFolderName}"`}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => doc.setNewFolderOpen(false)}
              disabled={doc.isCreatingFolder}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={doc.submitFolder}
              isLoading={doc.isCreatingFolder}
              disabled={doc.newFolderName.trim().length === 0}
            >
              Crear carpeta
            </Button>
          </>
        }
      >
        <Input
          label="Nombre de la carpeta"
          placeholder="Actas 2026"
          value={doc.newFolderName}
          onChange={(e) => doc.setNewFolderName(e.target.value)}
          autoFocus
        />
      </Modal>

      {/* Previsualización */}
      <Modal
        open={doc.preview !== null}
        onClose={() => doc.setPreview(null)}
        size="xl"
        title={doc.preview?.name}
        description={
          doc.preview ? `${formatBytes(doc.preview.size ?? 0)} · ${doc.preview.mimeType}` : undefined
        }
        footer={
          doc.preview && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => doc.preview && doc.download(doc.preview)}
            >
              Descargar
            </Button>
          )
        }
      >
        {doc.preview?.mimeType?.startsWith('image/') ? (
          <img
            src={doc.preview.previewUrl}
            alt={doc.preview.name}
            className="w-full rounded-xl border border-border"
          />
        ) : (
          <iframe
            src={doc.preview?.previewUrl}
            title={doc.preview?.name}
            className="w-full h-[65vh] rounded-xl border border-border bg-surface-2"
          />
        )}
      </Modal>

      <ConfirmDialog
        open={doc.pendingDelete !== null}
        onClose={() => doc.setPendingDelete(null)}
        onConfirm={doc.remove}
        isLoading={doc.isDeleting}
        title={`Eliminar "${doc.pendingDelete?.name}"`}
        message={
          doc.pendingDelete?.kind === 'folder'
            ? 'Se eliminarán también todos los archivos y subcarpetas que contiene. Esta acción no se puede deshacer.'
            : 'El archivo se eliminará del Drive del consejo. Esta acción no se puede deshacer.'
        }
        confirmLabel="Eliminar"
      />
    </>
  );
};

export default DocumentManager;
