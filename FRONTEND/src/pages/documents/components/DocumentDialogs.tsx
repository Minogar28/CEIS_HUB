import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatBytes } from '@/helpers/utils';
import type { DocumentsState } from './types';

/** Nueva carpeta, previsualización y confirmación de borrado. */
export const DocumentDialogs: React.FC<{ doc: DocumentsState }> = ({ doc }) => (
  <>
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
