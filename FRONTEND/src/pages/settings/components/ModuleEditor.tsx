import React, { useState } from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FilterChip } from '@/components/ui/FilterChip';
import type { SiteModule } from '@/types/site.types';
import { MODULE_LABELS } from '../helpers/siteModules';
import { ModuleForm } from './ModuleForm';

/** Contenido de cada página pública: se elige la página y se editan sus secciones. */
export const ModuleEditor: React.FC = () => {
  const [module, setModule] = useState<SiteModule>('home');
  const [isDirty, setIsDirty] = useState(false);
  const [pendingModule, setPendingModule] = useState<SiteModule | null>(null);

  const open = (next: SiteModule) => {
    if (next === module) return;
    if (isDirty) setPendingModule(next);
    else setModule(next);
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Página">
        {(Object.keys(MODULE_LABELS) as SiteModule[]).map((key) => (
          <FilterChip key={key} selected={key === module} onClick={() => open(key)}>
            {MODULE_LABELS[key]}
          </FilterChip>
        ))}
      </div>

      <ModuleForm key={module} module={module} onDirtyChange={setIsDirty} />

      <ConfirmDialog
        open={pendingModule !== null}
        onClose={() => setPendingModule(null)}
        onConfirm={() => {
          if (pendingModule) setModule(pendingModule);
          setIsDirty(false);
          setPendingModule(null);
        }}
        title="Descartar los cambios"
        message={`Hay cambios sin guardar en "${MODULE_LABELS[module]}". Si cambias de página se perderán.`}
        confirmLabel="Descartar cambios"
      />
    </div>
  );
};

export default ModuleEditor;
