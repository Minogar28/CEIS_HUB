import { File as FileIcon, FileSpreadsheet, FileText, Presentation } from 'lucide-react';

/** Ícono por tipo de adjunto (misma familia y trazo que el resto de la interfaz). */
export const AttachmentTypeIcon: React.FC<{ mimeType: string; className?: string }> = ({ mimeType, className }) => {
  if (mimeType === 'application/pdf' || mimeType.includes('word')) return <FileText className={className} />;
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return <FileSpreadsheet className={className} />;
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return <Presentation className={className} />;
  return <FileIcon className={className} />;
};
