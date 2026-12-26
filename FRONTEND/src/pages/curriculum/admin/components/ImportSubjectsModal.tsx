import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ApiError } from '@/helpers/apiError';
import { cn, formatBytes } from '@/helpers/utils';
import { downloadCurriculumSheet, importSubjects, previewImport } from '@/services/curriculum.service';
import type { Curriculum, ImportMode, ImportPreview, ImportRowError } from '@/types/curriculum.types';
import { ModalActions } from '@/components/ui/ModalActions';

export interface ImportSubjectsModalProps {
  curriculum: Curriculum;
  onClose: () => void;
  onImported: (curriculum: Curriculum) => void;
}

const MAX_BYTES = 2 * 1024 * 1024;

const MODES: { value: ImportMode; title: string; description: string }[] = [
  { value: 'merge', title: 'Combinar', description: 'Añade las nuevas y actualiza las que tengan el mismo código. No borra nada.' },
  { value: 'replace', title: 'Reemplazar todo', description: 'El pensum queda exactamente con las asignaturas del archivo. Las que no estén se borran con sus recursos de la guía.' },
];

const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

/**
 * Carga masiva de asignaturas desde Excel. El backend valida el archivo entero
 * antes de guardar: si una fila falla no se guarda ninguna y aquí se listan
 * los errores por fila y columna. En «Reemplazar todo» primero se pide una
 * vista previa y, si se van a borrar asignaturas, se avisa antes de confirmar.
 */
export const ImportSubjectsModal: React.FC<ImportSubjectsModalProps> = ({ curriculum, onClose, onImported }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<ImportMode>(curriculum.subjectsCount ? 'merge' : 'replace');
  const [progress, setProgress] = useState<number | null>(null);
  const [rowErrors, setRowErrors] = useState<ImportRowError[]>([]);
  const [downloading, setDownloading] = useState<'template' | 'export' | null>(null);
  // Vista previa de «Reemplazar todo» con asignaturas a borrar: el siguiente clic confirma
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [checking, setChecking] = useState(false);
  const isUploading = progress !== null;

  const changeMode = (next: ImportMode) => {
    setMode(next);
    setPreview(null);
  };

  const pick = (selected: File | undefined) => {
    setRowErrors([]);
    setPreview(null);
    if (!selected) return;
    if (!/\.xlsx$/i.test(selected.name)) {
      toast.error('Sube un archivo de Excel (.xlsx).');
      return;
    }
    if (selected.size > MAX_BYTES) {
      toast.error('El archivo supera los 2 MB.');
      return;
    }
    setFile(selected);
  };

  const download = async (kind: 'template' | 'export') => {
    setDownloading(kind);
    try {
      await downloadCurriculumSheet(kind === 'export' ? curriculum : undefined);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo descargar el archivo');
    } finally {
      setDownloading(null);
    }
  };

  const showErrors = (error: unknown) => {
    const errors = error instanceof ApiError ? (error.details?.errors as ImportRowError[] | undefined) : undefined;
    if (errors?.length) setRowErrors(errors);
    toast.error(error instanceof ApiError ? error.message : 'No se pudo importar el archivo');
  };

  const submit = async () => {
    if (!file) return;
    setRowErrors([]);
    if (mode === 'replace' && curriculum.subjectsCount > 0 && !preview) {
      setChecking(true);
      try {
        const result = await previewImport(curriculum.id, file, mode);
        // Solo hace falta confirmar si se borra algo; si no, se importa de una vez
        if (result.deleted > 0) {
          setPreview(result);
          return;
        }
      } catch (error) {
        showErrors(error);
        return;
      } finally {
        setChecking(false);
      }
    }
    setProgress(0);
    try {
      const result = await importSubjects(curriculum.id, file, mode, setProgress);
      const parts = [
        result.created && `${result.created} nuevas`,
        result.updated && `${result.updated} actualizadas`,
        result.deleted && `${result.deleted} eliminadas`,
        result.deletedResources && plural(result.deletedResources, 'recurso de la guía eliminado', 'recursos de la guía eliminados'),
      ].filter(Boolean);
      toast.success(`Importación completa: ${parts.join(', ') || 'sin cambios'}.`);
      onImported(result.curriculum);
    } catch (error) {
      setPreview(null);
      showErrors(error);
    } finally {
      setProgress(null);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      dismissible={!isUploading && !checking}
      title="Importar asignaturas desde Excel"
      description={`${curriculum.name} · ${curriculum.subjectsCount} asignaturas actualmente`}
      footer={
        <ModalActions
          onCancel={onClose}
          onConfirm={submit}
          confirmLabel={
            isUploading
              ? `Importando ${progress}%`
              : checking
                ? 'Revisando…'
                : preview
                  ? `Importar y eliminar ${plural(preview.deleted, 'asignatura', 'asignaturas')}`
                  : 'Importar'
          }
          busy={isUploading || checking}
          confirmDisabled={!file}
          confirmLeftIcon={<Upload className="h-4 w-4" />}
        />
      }
    >
      <div className="space-y-5">
        <section className="space-y-2">
          <p className="text-sm text-fg-muted">
            Usa la plantilla: una fila por asignatura con código, nombre, semestre, créditos y área. Los prerrequisitos van separados por comas y los temas por punto y coma.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />} isLoading={downloading === 'template'} onClick={() => download('template')}>
              Plantilla vacía
            </Button>
            {curriculum.subjectsCount > 0 && (
              <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />} isLoading={downloading === 'export'} onClick={() => download('export')}>
                Exportar las actuales
              </Button>
            )}
          </div>
        </section>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files[0]);
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-border-strong px-4 py-5 text-left transition-colors hover:border-ceis-primary hover:bg-ceis-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <FileSpreadsheet className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-fg">{file ? file.name : 'Elige o arrastra el archivo .xlsx'}</span>
            <span className="block text-sm text-fg-muted">{file ? formatBytes(file.size) : 'Máximo 2 MB y 500 filas'}</span>
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <fieldset className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium text-fg">Qué hacer con las asignaturas actuales</legend>
          {MODES.map((m) => (
            <label
              key={m.value}
              className={cn(
                'cursor-pointer rounded-xl border p-3 transition-colors',
                mode === m.value ? 'border-ceis-primary bg-ceis-primary/5' : 'border-border hover:bg-surface-2'
              )}
            >
              <input type="radio" name="import-mode" value={m.value} checked={mode === m.value} onChange={() => changeMode(m.value)} className="sr-only" />
              <span className="block text-sm font-semibold text-fg">{m.title}</span>
              <span className="block text-sm text-fg-muted">{m.description}</span>
            </label>
          ))}
        </fieldset>

        {preview && (
          <section className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10" role="alert">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Se eliminarán {plural(preview.deleted, 'asignatura que no está', 'asignaturas que no están')} en el archivo
              {preview.deletedResources > 0 && ` y ${plural(preview.deletedResources, 'recurso', 'recursos')} de su guía de estudio`}.
            </h3>
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Las asignaturas que siguen en el archivo se actualizan por código y conservan sus recursos
              {preview.created > 0 && `; se crean ${preview.created} nuevas`}. Si no quieres borrar nada, usa «Combinar».
            </p>
            <ul className="max-h-40 space-y-1 overflow-y-auto text-xs">
              {preview.removedSubjects.map((s) => (
                <li key={s.code} className="flex gap-2 text-amber-900 dark:text-amber-100">
                  <span className="shrink-0 font-semibold">{s.code}</span>
                  <span className="min-w-0 truncate">{s.name}</span>
                  {s.resources > 0 && <span className="ml-auto shrink-0">{plural(s.resources, 'recurso', 'recursos')}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {rowErrors.length > 0 && (
          <section className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-500/30 dark:bg-rose-500/10" aria-live="polite">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" /> No se guardó nada. Corrige {rowErrors.length === 1 ? 'este error' : `estos ${rowErrors.length} errores`} y vuelve a subir el archivo.
            </h3>
            <ul className="max-h-52 space-y-1 overflow-y-auto text-xs">
              {rowErrors.map((e, i) => (
                <li key={i} className="flex gap-2 text-rose-800 dark:text-rose-200">
                  <span className="shrink-0 font-semibold tabular-nums">Fila {e.row}</span>
                  <span className="shrink-0 text-rose-600 dark:text-rose-300">{e.column}</span>
                  <span>{e.message}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Modal>
  );
};

export default ImportSubjectsModal;
