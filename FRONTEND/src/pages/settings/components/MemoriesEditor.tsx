import React, { useState } from 'react';
import { toast } from 'sonner';
import { MultiImageField } from '@/components/media/MultiImageField';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/helpers/apiError';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getMemories, updateMemories } from '@/services/site.service';
import type { MemoryPhoto } from '@/types/site.types';

const MAX_MEMORIES = 60;

/** Galería «Recuerdos» del inicio: se sube, ordena y comenta cada foto; se guarda todo junto. */
export const MemoriesEditor: React.FC = () => {
  const { data, isLoading } = useAsyncResource(getMemories, []);
  // null = sin tocar; así lo cargado aparece sin copiarlo a un estado en un efecto
  const [draft, setDraft] = useState<MemoryPhoto[] | null>(null);
  const [saving, setSaving] = useState(false);
  const photos = draft ?? data ?? [];

  if (isLoading && !data) return <Skeleton className="h-40 rounded-xl" />;

  const save = async () => {
    setSaving(true);
    try {
      const saved = await updateMemories(photos.map((p) => ({ image: p.image, caption: p.caption.trim() })));
      setDraft(saved);
      toast.success(saved.length ? `Recuerdos guardados (${saved.length} fotos)` : 'Se quitaron todos los recuerdos');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudieron guardar los recuerdos');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <MultiImageField
        label="Fotos de recuerdos"
        max={MAX_MEMORIES}
        withCaptions
        value={photos}
        onChange={setDraft}
        hint="Eventos pasados y trabajo con los estudiantes. Salen en el inicio, en carrusel; sin fotos, la sección no aparece."
      />
      <div className="flex justify-end gap-2">
        {draft && (
          <Button type="button" variant="ghost" onClick={() => setDraft(null)} disabled={saving}>
            Descartar cambios
          </Button>
        )}
        <Button type="button" onClick={save} isLoading={saving} disabled={!draft}>
          Guardar recuerdos
        </Button>
      </div>
    </div>
  );
};
