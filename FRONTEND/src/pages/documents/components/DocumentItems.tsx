import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { cn, formatBytes, formatDate } from '@/helpers/utils';
import { isPreviewable, itemIcon } from '../helpers/documents';
import { ItemActions } from './ItemActions';
import type { DocumentsState } from './types';

/** La página actual de carpetas y archivos, en cuadrícula o en lista. */
export const DocumentItems: React.FC<{ doc: DocumentsState }> = ({ doc }) =>
  doc.view === 'grid' ? (
<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {doc.pagination.pageItems.map((item) => (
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
              <ItemActions item={item} doc={doc} />
            </div>
          </div>
          <p className="text-sm font-medium text-fg line-clamp-2 break-words" title={item.name}>
            {item.name}
          </p>
          <p className="text-sm text-fg-muted mt-1">
            {item.kind === 'folder' ? 'Carpeta' : formatBytes(item.size ?? 0)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
            {item.category && <Badge variant="secondary">{item.category}</Badge>}
            {item.isPublic && <Badge variant="success">En el sitio</Badge>}
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden">
      {doc.pagination.pageItems.map((item) => (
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
            <p className="text-sm text-fg-muted">
              {item.kind === 'folder' ? 'Carpeta' : formatBytes(item.size ?? 0)} ·{' '}
              {formatDate(item.updatedAt)}
            </p>
          </div>
          {item.isPublic && (
            <Badge variant="success" className="hidden sm:inline-flex">
              En el sitio
            </Badge>
          )}
          {item.category && (
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {item.category}
            </Badge>
          )}
          <ItemActions item={item} doc={doc} />
        </div>
      ))}
    </div>
  );
