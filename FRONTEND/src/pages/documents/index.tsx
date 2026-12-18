import React, { useState } from 'react';
import { ChevronRight, FilePlus2, Folder as FolderIcon, FolderPlus } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { ViewSwitch } from '@/components/ui/ViewSwitch';
import { PERMISSIONS } from '@/helpers/permissions';
import { cn } from '@/helpers/utils';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { PageHeader } from '@/layouts/PageHeader';
import { DocumentDialogs } from './components/DocumentDialogs';
import { DocumentItems } from './components/DocumentItems';
import { GoogleDocModal } from './components/GoogleDocModal';
import { UploadPanel } from './components/UploadPanel';
import { useDocuments } from './hooks/useDocuments';

const KIND_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'folder', label: 'Carpetas' },
  { value: 'file', label: 'Archivos' },
];
const VISIBILITY_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'public', label: 'Publicados en el sitio' },
  { value: 'private', label: 'Solo en el panel' },
];

export const DocumentManager: React.FC = () => {
  const categoryOptions = useCatalogOptions('document_categories');
  const [googleDocOpen, setGoogleDocOpen] = useState(false);
  const doc = useDocuments();

  return (
    <>
      <PageHeader
        title="Gestión documental"
        description="Archivos del consejo alojados en el Drive institucional del CEIS."
        actions={
          <Can do={PERMISSIONS.DOCUMENTS_UPLOAD}>
            <Button variant="outline" size="sm" leftIcon={<FilePlus2 className="w-4 h-4" />} onClick={() => setGoogleDocOpen(true)}>
              Documento de Google
            </Button>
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

      {doc.canUpload && <UploadPanel doc={doc} categoryOptions={categoryOptions} />}

      <div className="mb-4">
        <TableToolbar
          search={{ value: doc.searchTerm, onChange: doc.setSearchTerm, placeholder: 'Buscar en todos los documentos…' }}
          filters={[
            { key: 'kind', label: 'Mostrar', options: KIND_OPTIONS, value: doc.kind, onChange: doc.setKind },
            { key: 'category', label: 'Categoría', options: [{ value: 'all', label: 'Todas' }, ...categoryOptions], value: doc.category, onChange: doc.setCategory },
            { key: 'visibility', label: 'Visibilidad', options: VISIBILITY_OPTIONS, value: doc.visibility, onChange: doc.setVisibility },
          ]}
        >
          <ViewSwitch views={['grid', 'list'] as const} value={doc.view} onChange={doc.setView} />
        </TableToolbar>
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
      ) : doc.pagination.total === 0 ? (
        <div className="bg-surface border border-border rounded-2xl">
          <EmptyState
            icon={<FolderIcon className="w-6 h-6" />}
            title={doc.searchResults || doc.hasItems ? 'Sin coincidencias' : 'Esta carpeta está vacía'}
            description={
              doc.searchResults || doc.hasItems
                ? 'Prueba con otra búsqueda o filtro.'
                : doc.canUpload
                  ? 'Arrastra archivos a la zona de carga para empezar.'
                  : 'Aún no hay documentos publicados aquí.'
            }
          />
        </div>
      ) : (
        <DocumentItems doc={doc} />
      )}

      <Pagination
        className="mt-4"
        page={doc.pagination.page}
        totalPages={doc.pagination.totalPages}
        total={doc.pagination.total}
        onPageChange={doc.pagination.setPage}
      />

      <p className="mt-4 text-xs text-fg-muted bg-surface-3 rounded-xl p-3.5 leading-relaxed">
        <strong className="text-fg">Cómo se conecta con Google:</strong> el backend usa una cuenta de
        servicio con acceso a la carpeta compartida del consejo. El navegador nunca recibe
        credenciales de Google ni el identificador de la carpeta raíz.
      </p>

      <DocumentDialogs doc={doc} />
      {googleDocOpen && <GoogleDocModal onClose={() => setGoogleDocOpen(false)} />}
    </>
  );
};

export default DocumentManager;
