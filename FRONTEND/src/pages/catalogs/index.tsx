import React, { useState } from 'react';
import { Plus, Tags } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { PERMISSIONS } from '@/helpers/permissions';
import { usePermissions } from '@/hooks/usePermissions';
import { PageHeader } from '@/layouts/PageHeader';
import { DEFAULT_AREA_COLOR } from '@/data/curriculum';
import { CATALOG_TYPES, type CatalogEntry, type CatalogType } from '@/types/catalogs.types';
import { CatalogEntryRow } from './components/CatalogEntryRow';
import { useCatalogAdmin } from './hooks/useCatalogAdmin';

/** Áreas del pensum, líneas de investigación, categorías y tipos: se crean aquí, no vienen fijos. */
export const Catalogs: React.FC = () => {
  const [type, setType] = useState<CatalogType>('curriculum_areas');
  const meta = CATALOG_TYPES.find((c) => c.type === type)!;
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission(PERMISSIONS.SETTINGS_UPDATE);
  const c = useCatalogAdmin(type);

  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_AREA_COLOR);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CatalogEntry | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setCreateError('Escribe al menos 2 caracteres.');
    setCreating(true);
    const error = await c.create({ name: name.trim(), ...(meta.hasColor ? { color } : {}) });
    setCreating(false);
    setCreateError(error);
    if (!error) setName('');
  };

  const changeType = (next: CatalogType) => {
    setType(next);
    setName('');
    setCreateError(null);
  };

  return (
    <>
      <PageHeader
        title="Catálogos"
        description="Las áreas del pensum, las líneas de investigación y las categorías y tipos que se eligen en los formularios. Renombrar una entrada actualiza los registros que la usan."
      />

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Catálogo">
        {CATALOG_TYPES.map((t) => (
          <FilterChip key={t.type} role="tab" aria-selected={t.type === type} selected={t.type === type} onClick={() => changeType(t.type)}>
            {t.label}
          </FilterChip>
        ))}
      </div>

      <section aria-label={meta.label} className="overflow-hidden rounded-2xl border border-border bg-surface">
        <header className="border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold text-fg">{meta.label}</h2>
          <p className="text-sm text-fg-muted">{meta.hint}</p>
        </header>

        {canEdit && (
          <form onSubmit={submit} className="flex flex-wrap items-start gap-3 border-b border-border bg-surface-2 px-4 py-3">
            {meta.hasColor && (
              <label className="relative mt-1 h-8 w-8 shrink-0 cursor-pointer" title="Color">
                <span className="sr-only">Color de la nueva {meta.singular}</span>
                <span className="block h-8 w-8 rounded-full border border-border" style={{ backgroundColor: color }} aria-hidden />
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            )}
            <div className="min-w-56 flex-1">
              <Input
                aria-label={`Nombre de la nueva ${meta.singular}`}
                placeholder={`Nueva ${meta.singular}`}
                value={name}
                maxLength={80}
                onChange={(e) => (setName(e.target.value), setCreateError(null))}
                error={createError ?? undefined}
              />
            </div>
            <Button type="submit" leftIcon={<Plus className="h-4 w-4" />} isLoading={creating}>
              Crear
            </Button>
          </form>
        )}

        {c.isLoading ? (
          <div className="space-y-2 p-4">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : c.error ? (
          <div className="p-4">
            <p className="text-sm text-red-700 dark:text-red-300">{c.error.message}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={c.reload}>
              Reintentar
            </Button>
          </div>
        ) : c.entries.length === 0 ? (
          <EmptyState icon={<Tags className="h-6 w-6" />} title={`Aún no hay ${meta.label.toLowerCase()}`} description="Crea la primera con el campo de arriba." />
        ) : (
          <ul className="divide-y divide-border">
            {c.entries.map((entry, i) => (
              <CatalogEntryRow
                key={`${entry.id}-${entry.name}-${entry.color}`}
                entry={entry}
                hasColor={meta.hasColor}
                canEdit={canEdit}
                busy={c.busyId === entry.id}
                isFirst={i === 0}
                isLast={i === c.entries.length - 1}
                onSave={(data) => c.update(entry, data)}
                onMove={(delta) => void c.move(i, delta)}
                onDelete={() => setPendingDelete(entry)}
              />
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (pendingDelete) await c.remove(pendingDelete);
          setPendingDelete(null);
        }}
        title={`¿Eliminar "${pendingDelete?.name ?? ''}"?`}
        message="Dejará de aparecer en los formularios y filtros. Ningún registro la usa."
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={Boolean(pendingDelete && c.busyId === pendingDelete.id)}
      />
    </>
  );
};

export default Catalogs;
