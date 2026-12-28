import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Skeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/helpers/formErrors';
import { moduleFormSchema, toPoints, type ModuleFormValues } from '@/helpers/validations/site.schema';
import { setSiteModule, useSiteSections } from '@/hooks/useSiteModules';
import { resetSiteModule, updateSiteModule } from '@/services/site.service';
import type { SiteModule, SiteSection } from '@/types/site.types';
import { MODULE_LABELS, REORDERABLE, SECTION_SPECS, TEXT_LABELS } from '../helpers/siteModules';
import { SectionItems } from './SectionItems';

const toForm = (sections: SiteSection[]): ModuleFormValues => ({
  sections: sections.map((s) => ({ ...s, body: s.body ?? '', items: s.items.map((i) => ({ ...i, points: i.points.join('\n') })) })),
});
const fromForm = (values: ModuleFormValues): SiteSection[] =>
  values.sections.map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, points: toPoints(i.points) })) }));

export interface ModuleFormProps {
  module: SiteModule;
  onDirtyChange: (dirty: boolean) => void;
}

/** Espera a tener lo guardado en la BD antes de armar el formulario. */
export const ModuleForm: React.FC<ModuleFormProps> = (props) => {
  const sections = useSiteSections(props.module);
  if (!sections) return <Skeleton className="h-64 rounded-xl" />;
  return <ModuleFormFields {...props} sections={sections} />;
};

const ModuleFormFields: React.FC<ModuleFormProps & { sections: SiteSection[] }> = ({ module, onDirtyChange, sections }) => {
  const values = useMemo(() => toForm(sections), [sections]);
  const form = useForm<ModuleFormValues>({ resolver: zodResolver(moduleFormSchema), values });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const list = useFieldArray({ control, name: 'sections', keyName: 'fieldId' });
  const [confirmReset, setConfirmReset] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const canReorder = REORDERABLE.includes(module);

  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);

  const submit = async (next: ModuleFormValues) => {
    try {
      const saved = await updateSiteModule(module, fromForm(next));
      setSiteModule(module, saved);
      form.reset(toForm(saved));
      toast.success(`Página "${MODULE_LABELS[module]}" actualizada`);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar la página');
    }
  };

  const restore = async () => {
    setIsResetting(true);
    try {
      const original = await resetSiteModule(module);
      setSiteModule(module, original);
      form.reset(toForm(original));
      toast.success('Contenido original restaurado');
      setConfirmReset(false);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo restaurar la página');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      {list.fields.map((field, i) => {
        const spec = SECTION_SPECS[module][field.key];
        if (!spec) return null;
        const sectionErrors = errors.sections?.[i];
        return (
          <fieldset key={field.fieldId} aria-label={spec.label} className="min-w-0 space-y-4 rounded-xl border border-border p-4">
            <div className="flex items-center gap-2">
              <h4 className="mr-auto text-sm font-semibold text-fg">{spec.label}</h4>
              {!spec.fixed && (
                <Controller
                  control={control}
                  name={`sections.${i}.visible`}
                  render={({ field: visible }) => (
                    <Switch checked={visible.value} onChange={visible.onChange} label={<span className="text-xs">Visible</span>} className="items-center gap-2" />
                  )}
                />
              )}
              {canReorder && (
                <>
                  <IconButton label={`Subir ${spec.label}`} type="button" disabled={i === 0} onClick={() => list.move(i, i - 1)}>
                    <ArrowUp className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label={`Bajar ${spec.label}`}
                    type="button"
                    disabled={i === list.fields.length - 1}
                    onClick={() => list.move(i, i + 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconButton>
                </>
              )}
            </div>
            {spec.hint && <p className="text-sm text-fg-muted">{spec.hint}</p>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {spec.fields.map((name) => {
                const id = `${module}-${field.key}-${name}`;
                const error = sectionErrors?.[name]?.message;
                return name === 'subtitle' || name === 'body' ? (
                  <div key={name} className="sm:col-span-2">
                    <Textarea id={id} label={TEXT_LABELS[name]} rows={name === 'body' ? 10 : 2} error={error} {...register(`sections.${i}.${name}`)} />
                  </div>
                ) : (
                  <Input key={name} id={id} label={TEXT_LABELS[name]} error={error} {...register(`sections.${i}.${name}`)} />
                );
              })}
            </div>

            {spec.items && <SectionItems index={i} idPrefix={`${module}-${field.key}`} spec={spec.items} control={control} register={register} errors={errors} />}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
        <Button type="button" variant="ghost" size="sm" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={() => setConfirmReset(true)}>
          Volver al contenido original
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting} disabled={!isDirty}>
          Guardar página
        </Button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={restore}
        isLoading={isResetting}
        title={`Restaurar "${MODULE_LABELS[module]}"`}
        message="Se perderán los textos, las imágenes y el orden que hayas personalizado en esta página."
        confirmLabel="Restaurar"
      />
    </form>
  );
};

export default ModuleForm;
