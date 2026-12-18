import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileText, Presentation, Sheet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { ApiError } from '@/helpers/apiError';
import { cn } from '@/helpers/utils';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { usePermissions } from '@/hooks/usePermissions';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from '@/routes/routes';
import { createGoogleFile, getGoogleFolders } from '@/services/google.service';
import type { GoogleFile, GoogleFileKind } from '@/types/google.types';

const KINDS: { value: GoogleFileKind; label: string; icon: React.ElementType }[] = [
  { value: 'document', label: 'Documento', icon: FileText },
  { value: 'spreadsheet', label: 'Hoja de cálculo', icon: Sheet },
  { value: 'presentation', label: 'Presentación', icon: Presentation },
];

/** Crea un archivo de Google en una de las carpetas sincronizadas de la cuenta conectada. */
export const GoogleDocModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { data, isLoading } = useAsyncResource(getGoogleFolders, []);
  const { hasPermission } = usePermissions();
  const [kind, setKind] = useState<GoogleFileKind>('document');
  const [title, setTitle] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<GoogleFile | null>(null);

  const folder = folderId ?? data?.defaultFolderId ?? '';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('El título es obligatorio');
      document.getElementById('titulo-google')?.focus();
      return;
    }
    setSaving(true);
    try {
      const file = await createGoogleFile({
        title: title.trim(),
        kind,
        folderId: folder || undefined,
        content: kind === 'document' && content.trim() ? content : undefined,
      });
      setCreated(file);
      toast.success('Archivo creado en tu Google Drive.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Google no pudo crear el archivo.');
    } finally {
      setSaving(false);
    }
  };

  const body = () => {
    if (isLoading) return <Skeleton className="h-40 w-full rounded-xl" />;
    if (!data?.connected) {
      return (
        <p className="rounded-xl bg-surface-2 p-4 text-sm text-fg-muted">
          Todavía no hay una cuenta de Google conectada.{' '}
          {hasPermission(PERMISSIONS.SETTINGS_UPDATE) ? (
            <Link to={`${ROUTES.adminSettings}#google`} className="font-semibold text-ceis-primary hover:underline">
              Conéctala en Configuración
            </Link>
          ) : (
            'Pídele a quien administra la configuración que la conecte.'
          )}
        </p>
      );
    }
    if (created) {
      return (
        <div className="space-y-3 rounded-xl bg-surface-2 p-4 text-sm">
          <p className="font-semibold text-fg">«{created.name}» está listo.</p>
          <a
            href={created.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-ceis-primary hover:underline"
          >
            Abrir en Google <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </div>
      );
    }
    return (
      <form id="google-doc" className="space-y-4" onSubmit={submit}>
        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-fg">Tipo de archivo</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {KINDS.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ceis-primary',
                  kind === value ? 'border-ceis-primary bg-ceis-primary/10 font-semibold text-fg' : 'border-border text-fg-muted hover:bg-surface-3'
                )}
              >
                <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} className="sr-only" />
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Input
          id="titulo-google"
          label="Título"
          value={title}
          error={error ?? undefined}
          maxLength={200}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          placeholder="Acta de la asamblea 2027-03"
        />
        <Select
          id="carpeta-google"
          label="Carpeta"
          value={folder}
          onChange={(e) => setFolderId(e.target.value)}
          helperText={data.folders.length ? undefined : 'Sincroniza las carpetas en Configuración para elegir otra.'}
          options={[
            ...(data.defaultFolderId ? [] : [{ value: '', label: 'Mi unidad (raíz)' }]),
            ...data.folders.map((f) => ({ value: f.id, label: f.path })),
            ...(data.defaultFolderId && !data.folders.some((f) => f.id === data.defaultFolderId)
              ? [{ value: data.defaultFolderId, label: 'Carpeta por defecto' }]
              : []),
          ]}
        />
        {kind === 'document' && (
          <Textarea
            id="contenido-google"
            label="Texto inicial (opcional)"
            value={content}
            rows={6}
            maxLength={100000}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escribe o pega el texto. Una línea en blanco separa los párrafos."
          />
        )}
      </form>
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Nuevo archivo de Google"
      footer={
        created || !data?.connected ? (
          <Button variant="primary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" type="submit" form="google-doc" isLoading={saving}>
              Crear en Google Drive
            </Button>
          </>
        )
      }
    >
      {body()}
    </Modal>
  );
};

export default GoogleDocModal;
