import {
  File,
  FileSpreadsheet,
  FileText,
  Folder as FolderIcon,
  Image as ImageIcon,
} from 'lucide-react';
import type { DriveItem } from '@/types/documents.types';

export function itemIcon(item: DriveItem) {
  if (item.kind === 'folder') return <FolderIcon className="w-5 h-5" />;
  const mime = item.mimeType ?? '';
  if (mime.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime === 'text/csv') {
    return <FileSpreadsheet className="w-5 h-5" />;
  }
  if (mime === 'application/pdf' || mime.includes('word')) return <FileText className="w-5 h-5" />;
  return <File className="w-5 h-5" />;
}

export const isPreviewable = (item: DriveItem) =>
  Boolean(item.previewUrl) &&
  (item.mimeType?.startsWith('image/') || item.mimeType === 'application/pdf');

/** Filtros del gestor; 'all' = sin filtrar. Las carpetas no tienen categoría ni visibilidad. */
export function filterItems(items: DriveItem[], filters: { kind: string; category: string; visibility: string }): DriveItem[] {
  return items.filter(
    (item) =>
      (filters.kind === 'all' || item.kind === filters.kind) &&
      (filters.category === 'all' || item.category === filters.category) &&
      (filters.visibility === 'all' || (item.kind === 'file' && Boolean(item.isPublic) === (filters.visibility === 'public')))
  );
}
