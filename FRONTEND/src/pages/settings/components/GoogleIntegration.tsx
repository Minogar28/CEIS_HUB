import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, FolderSync, Link2Off, LogIn, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/helpers/apiError';
import { formatDate } from '@/helpers/utils';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import {
  disconnectGoogle,
  getGoogleStatus,
  startGoogleConnection,
  syncGoogle,
  updateGoogleIntegration,
} from '@/services/google.service';
import type { GoogleIntegrationPayload, GoogleIntegrationStatus } from '@/types/google.types';

/** Resultado que deja el backend en ?google= al volver de Google. */
const CALLBACK_MESSAGES: Record<string, { ok: boolean; text: string }> = {
  conectado: { ok: true, text: 'Cuenta de Google conectada. Ahora sincroniza las carpetas.' },
  cancelado: { ok: false, text: 'Cancelaste el permiso en Google. La cuenta no se conectó.' },
  'estado-invalido': { ok: false, text: 'La solicitud venció o no salió de este navegador. Inténtalo de nuevo.' },
  'sin-token': { ok: false, text: 'Google no entregó acceso sin conexión. Quita la app en myaccount.google.com/permissions y vuelve a conectar.' },
  'sin-configurar': { ok: false, text: 'Falta el cliente OAuth. Guarda el id y el secreto primero.' },
  error: { ok: false, text: 'Google rechazó la conexión. Revisa el cliente OAuth y la URI de redirección.' },
};

const message = (error: unknown, fallback: string) => (error instanceof ApiError ? error.message : fallback);

const FolderPicker: React.FC<{
  label: string;
  helper: string;
  value: string;
  status: GoogleIntegrationStatus;
  onChange: (value: string) => void;
}> = ({ label, helper, value, status, onChange }) =>
  status.folders.length ? (
    <Select
      label={label}
      helperText={helper}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={[
        { value: '', label: 'Sin elegir (Mi unidad)' },
        ...status.folders.map((f) => ({ value: f.id, label: f.path })),
        // Mantiene visible una carpeta guardada que ya no está en la lista
        ...(value && !status.folders.some((f) => f.id === value) ? [{ value, label: `Id ${value}` }] : []),
      ]}
    />
  ) : (
    <Input label={label} helperText={helper} value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="Id de la carpeta" />
  );

const formOf = (data: GoogleIntegrationStatus) => ({
  clientId: data.clientId ?? '',
  clientSecret: '',
  rootFolderId: data.rootFolderId ?? '',
  documentsFolderId: data.documentsFolderId ?? '',
  formsFolderId: data.formsFolderId ?? '',
});

/** Conexión con la cuenta de Google donde se crean documentos y formularios. */
export const GoogleIntegration: React.FC = () => {
  const { data, isLoading, error, reload } = useAsyncResource(getGoogleStatus, []);
  const [params, setParams] = useSearchParams();

  // Aviso al volver del consentimiento de Google
  useEffect(() => {
    const result = params.get('google');
    if (!result) return;
    const info = CALLBACK_MESSAGES[result] ?? CALLBACK_MESSAGES.error;
    if (info.ok) toast.success(info.text);
    else toast.error(info.text);
    const next = new URLSearchParams(params);
    next.delete('google');
    setParams(next, { replace: true });
  }, [params, setParams]);

  if (isLoading && !data) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (error || !data) {
    return (
      <div className="rounded-xl bg-surface-2 p-4 text-sm text-fg-muted">
        No se pudo leer el estado de la integración.{' '}
        <button type="button" onClick={reload} className="font-semibold text-ceis-primary underline">
          Reintentar
        </button>
      </div>
    );
  }
  // Cada lectura del servidor reinicia el formulario con lo guardado
  return <GoogleIntegrationForm key={JSON.stringify(data)} initial={data} onReload={reload} />;
};

const GoogleIntegrationForm: React.FC<{ initial: GoogleIntegrationStatus; onReload: () => void }> = ({ initial, onReload }) => {
  const [current, setStatus] = useState<GoogleIntegrationStatus>(initial);
  const [form, setForm] = useState(() => formOf(initial));
  const [busy, setBusy] = useState<'save' | 'connect' | 'sync' | 'disconnect' | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  const run = async (kind: NonNullable<typeof busy>, action: () => Promise<GoogleIntegrationStatus>, success: string) => {
    setBusy(kind);
    try {
      const next = await action();
      setStatus(next);
      setForm((f) => ({ ...f, clientSecret: '' }));
      toast.success(success);
    } catch (err) {
      toast.error(message(err, 'No se pudo completar la acción.'));
    } finally {
      setBusy(null);
    }
  };

  const fromEnv = current.credentialsSource === 'env';
  const save = () => {
    const payload: GoogleIntegrationPayload = {
      rootFolderId: form.rootFolderId || null,
      documentsFolderId: form.documentsFolderId || null,
      formsFolderId: form.formsFolderId || null,
    };
    if (!fromEnv) {
      payload.clientId = form.clientId;
      if (form.clientSecret) payload.clientSecret = form.clientSecret;
    }
    return run('save', () => updateGoogleIntegration(payload), 'Configuración de Google guardada.');
  };

  const connect = async () => {
    setBusy('connect');
    try {
      const { url } = await startGoogleConnection();
      window.location.assign(url);
    } catch (err) {
      toast.error(message(err, 'No se pudo iniciar la conexión con Google.'));
      setBusy(null);
    }
  };

  return (
    <div id="google" className="space-y-5">
      {/* Estado de la cuenta */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-fg">
            {current.connected ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden /> : null}
            {current.connected ? current.accountEmail ?? 'Cuenta conectada' : 'Ninguna cuenta conectada'}
          </p>
          <p className="mt-0.5 text-sm text-fg-muted">
            {current.connected
              ? `Conectada el ${formatDate(current.connectedAt ?? '')}${current.syncedAt ? ` · carpetas leídas el ${formatDate(current.syncedAt)}` : ' · falta sincronizar las carpetas'}`
              : current.configured
                ? 'Conecta la cuenta de Google donde quieres guardar documentos y formularios.'
                : 'Primero guarda abajo el Id y el secreto del cliente (paso 1). Los obtienes en Google Cloud, en «Credenciales».'}
          </p>
          {current.syncError && <p role="alert" className="mt-1 text-xs font-medium text-danger">{current.syncError}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {current.connected ? (
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FolderSync className="h-4 w-4" />}
                isLoading={busy === 'sync'}
                onClick={() => run('sync', syncGoogle, 'Carpetas sincronizadas.')}
              >
                Sincronizar carpetas
              </Button>
              <Button variant="ghost" size="sm" leftIcon={<Link2Off className="h-4 w-4" />} onClick={() => setConfirmDisconnect(true)}>
                Desconectar
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<LogIn className="h-4 w-4" />}
              disabled={!current.configured || !current.encryptionReady}
              isLoading={busy === 'connect'}
              onClick={connect}
            >
              Conectar con Google
            </Button>
          )}
        </div>
      </div>

      {!current.encryptionReady && (
        <p className="rounded-xl bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
          Aún no se puede conectar: pide a quien administra el servidor que defina la clave de cifrado{' '}
          <code className="font-mono">INTEGRATIONS_ENCRYPTION_KEY</code>. Sin ella no se guarda el permiso de Google.
        </p>
      )}

      {/* 1. Cliente OAuth */}
      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold text-fg">1. Cliente OAuth de Google Cloud</legend>
        {fromEnv ? (
          <p className="text-sm text-fg-muted">
            El cliente <span className="font-mono text-fg">{current.clientId}</span> se definió al instalar el servidor y no se cambia desde aquí.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Id de cliente"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value.trim() })}
              placeholder="1234-abc.apps.googleusercontent.com"
              autoComplete="off"
            />
            <Input
              label="Secreto de cliente"
              type="password"
              value={form.clientSecret}
              onChange={(e) => setForm({ ...form, clientSecret: e.target.value })}
              placeholder={current.hasClientSecret ? 'Guardado · escribe uno nuevo para cambiarlo' : 'GOCSPX-…'}
              helperText="Se guarda cifrado y nunca se vuelve a mostrar."
              autoComplete="new-password"
            />
          </div>
        )}
        <p className="text-sm text-fg-muted">
          URI de redirección autorizada (cópiala tal cual en Google Cloud):{' '}
          <code className="select-all break-all rounded bg-surface-3 px-1.5 py-0.5 font-mono text-fg">{current.redirectUri}</code>
        </p>
      </fieldset>

      {/* 2. Carpetas */}
      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold text-fg">2. Carpetas de Google Drive</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <FolderPicker
            label="Carpeta raíz"
            helper="Se leen sus subcarpetas al sincronizar."
            value={form.rootFolderId}
            status={current}
            onChange={(rootFolderId) => setForm({ ...form, rootFolderId })}
          />
          <FolderPicker
            label="Documentos nuevos"
            helper="Destino por defecto al crear un documento."
            value={form.documentsFolderId}
            status={current}
            onChange={(documentsFolderId) => setForm({ ...form, documentsFolderId })}
          />
          <FolderPicker
            label="Formularios"
            helper="Donde se guardan los Google Forms publicados."
            value={form.formsFolderId}
            status={current}
            onChange={(formsFolderId) => setForm({ ...form, formsFolderId })}
          />
        </div>
        {current.folders.length > 0 && (
          <p className="text-sm text-fg-muted">
            <Badge variant="secondary">{current.folders.length}</Badge> carpetas disponibles.
            {current.rootFolderId && (
              <a
                href={`https://drive.google.com/drive/folders/${current.rootFolderId}`}
                target="_blank"
                rel="noreferrer"
                className="ml-2 inline-flex items-center gap-1 font-medium text-ceis-primary hover:underline"
              >
                Abrir la raíz en Drive <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            )}
          </p>
        )}
      </fieldset>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button variant="ghost" size="sm" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={onReload}>
          Recargar estado
        </Button>
        <Button variant="primary" size="sm" isLoading={busy === 'save'} onClick={save}>
          Guardar configuración
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDisconnect}
        onClose={() => setConfirmDisconnect(false)}
        onConfirm={async () => {
          await run('disconnect', disconnectGoogle, 'Cuenta de Google desconectada.');
          setConfirmDisconnect(false);
        }}
        title="Desconectar la cuenta de Google"
        message="CEIS HUB dejará de crear documentos y de publicar formularios hasta que vuelvas a conectarla. Los archivos ya creados siguen en Drive."
        confirmLabel="Desconectar"
        isLoading={busy === 'disconnect'}
      />
    </div>
  );
};

export default GoogleIntegration;
