/** Fila icono + etiqueta + valor de la barra lateral del detalle. */
export const InfoRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="shrink-0 w-8 h-8 rounded-lg bg-surface-3 text-fg-muted flex items-center justify-center">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-[11px] uppercase tracking-wider font-semibold text-fg-subtle">{label}</p>
      <div className="text-sm text-fg break-words">{value}</div>
    </div>
  </div>
);
