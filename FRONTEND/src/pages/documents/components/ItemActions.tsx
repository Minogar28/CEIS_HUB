import React from 'react';
import { Download, Eye, Globe, Trash2 } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { Button } from '@/components/ui/Button';
import { PERMISSIONS } from '@/helpers/permissions';
import { cn } from '@/helpers/utils';
import type { DriveItem } from '@/types/documents.types';
import { isPreviewable } from '../helpers/documents';
import type { DocumentsState } from './types';

/** Previsualizar, descargar, publicar en el sitio y eliminar, según permisos. */
export const ItemActions: React.FC<{ item: DriveItem; doc: DocumentsState }> = ({ item, doc }) => (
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
    {item.kind === 'file' && (
      <Can do={PERMISSIONS.DOCUMENTS_UPDATE}>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            void doc.togglePublic(item);
          }}
          title={item.isPublic ? 'Quitar del sitio' : 'Publicar en el sitio'}
          aria-pressed={item.isPublic}
          className={cn('p-2', item.isPublic && 'text-ceis-primary')}
        >
          <Globe className="w-4 h-4" />
        </Button>
      </Can>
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
