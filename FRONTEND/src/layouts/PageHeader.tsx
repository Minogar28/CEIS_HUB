import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

/** Encabezado reutilizable de cada página del panel. */
export const PageHeader: React.FC<{
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  backTo?: string;
}> = ({ title, description, actions, backTo }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div className="min-w-0">
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-ceis-primary mb-1.5 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Volver
        </Link>
      )}
      <h2 className="text-xl font-bold text-fg tracking-tight">{title}</h2>
      {description && <p className="text-sm text-fg-muted mt-1">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);
