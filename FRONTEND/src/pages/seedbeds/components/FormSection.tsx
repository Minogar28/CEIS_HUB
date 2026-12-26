import { Card } from '@/components/ui/Card';

/** Sección agrupada del formulario de semillero. */
export const FormSection: React.FC<{
  title: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ title, hint, children }) => (
  <Card className="p-5 sm:p-6">
    <div className="mb-4">
      <h3 className="text-sm font-bold text-fg">{title}</h3>
      {hint && <p className="text-sm text-fg-muted mt-0.5">{hint}</p>}
    </div>
    <div className="space-y-4">{children}</div>
  </Card>
);
