import { Card } from '@/components/ui/Card';

/** Tarjeta de sección de la página de configuración. */
export const Section: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ icon, title, description, children }) => (
  <Card className="p-5 sm:p-6">
    <div className="flex items-start gap-3 mb-4">
      <div className="shrink-0 w-10 h-10 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-bold text-fg">{title}</h3>
        <p className="text-xs text-fg-muted mt-0.5">{description}</p>
      </div>
    </div>
    {children}
  </Card>
);
