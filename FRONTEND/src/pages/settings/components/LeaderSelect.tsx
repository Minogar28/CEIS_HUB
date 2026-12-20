import React from 'react';
import { Select, type SelectOption } from '@/components/ui/Select';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getCurrentBoard } from '@/services/ceis.service';

/** Junta Directiva y representantes del periodo vigente, como opciones de líder. Una sola petición por sección. */
export function useLeaderOptions(enabled: boolean): { options: SelectOption[]; isLoading: boolean } {
  const { data, isLoading } = useAsyncResource(() => (enabled ? getCurrentBoard() : Promise.resolve(null)), [enabled]);
  const options: SelectOption[] = [];
  const seen = new Set<string>();
  const add = (name: string, detail: string) => {
    if (!name || seen.has(name)) return;
    seen.add(name);
    options.push({ value: name, label: `${name} · ${detail}` });
  };
  data?.members.forEach((m) => add(m.name, m.role || 'Junta Directiva'));
  data?.representatives.forEach((r) => add(r.name, `Representante de ${r.semester}.° semestre`));
  return { options, isLoading: enabled && isLoading };
}

export interface LeaderSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: SelectOption[];
  isLoading: boolean;
  error?: string;
}

/** Se guarda el nombre del líder; si quien estaba ya no figura en la junta vigente, se conserva como opción. */
export const LeaderSelect: React.FC<LeaderSelectProps> = ({ value, onChange, options, isLoading, ...props }) => {
  const all: SelectOption[] = [{ value: '', label: isLoading ? 'Cargando integrantes…' : 'Sin líder' }, ...options];
  if (value && !options.some((o) => o.value === value)) all.push({ value, label: `${value} · fuera de la junta vigente` });
  return <Select {...props} value={value} onChange={(e) => onChange(e.target.value)} options={all} />;
};

export default LeaderSelect;
