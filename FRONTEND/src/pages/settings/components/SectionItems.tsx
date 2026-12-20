import React from 'react';
import { Controller, useFieldArray, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import type { ModuleFormValues } from '@/helpers/validations/site.schema';
import { SECTION_ICONS } from '@/types/site.types';
import { ICON_LABELS, type SectionSpec } from '../helpers/siteModules';
import { LeaderSelect, useLeaderOptions } from './LeaderSelect';

const MAX_ITEMS = 12;
const ICON_OPTIONS = [{ value: '', label: 'Predeterminado' }, ...SECTION_ICONS.map((icon) => ({ value: icon, label: ICON_LABELS[icon] }))];

export interface SectionItemsProps {
  /** Posición de la sección en el formulario. */
  index: number;
  idPrefix: string;
  spec: NonNullable<SectionSpec['items']>;
  control: Control<ModuleFormValues>;
  register: UseFormRegister<ModuleFormValues>;
  errors: FieldErrors<ModuleFormValues>;
}

/** Elementos de una sección (accesos, pilares, comités…): añadir, quitar y ordenar. */
export const SectionItems: React.FC<SectionItemsProps> = ({ index, idPrefix, spec, control, register, errors }) => {
  const items = useFieldArray({ control, name: `sections.${index}.items` });
  const has = (field: (typeof spec.fields)[number]) => spec.fields.includes(field);
  const leaders = useLeaderOptions(Boolean(spec.badgeFromBoard));

  return (
    <div className="space-y-3">
      {items.fields.map((item, j) => {
        const path = `sections.${index}.items.${j}` as const;
        const id = (name: string) => `${idPrefix}-${j}-${name}`;
        const error = errors.sections?.[index]?.items?.[j];
        const label = `${spec.noun} ${j + 1}`;
        return (
          <div key={item.id} className="space-y-3 rounded-xl bg-surface-2 p-3">
            <div className="flex items-end gap-1">
              <div className="mr-1 flex-1">
                <Input id={id('title')} label={`Título del ${label}`} error={error?.title?.message} {...register(`${path}.title`)} />
              </div>
              <IconButton label={`Subir ${label}`} type="button" disabled={j === 0} onClick={() => items.move(j, j - 1)}>
                <ArrowUp className="h-4 w-4" />
              </IconButton>
              <IconButton
                label={`Bajar ${label}`}
                type="button"
                disabled={j === items.fields.length - 1}
                onClick={() => items.move(j, j + 1)}
              >
                <ArrowDown className="h-4 w-4" />
              </IconButton>
              <IconButton label={`Quitar ${label}`} danger type="button" onClick={() => items.remove(j)}>
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {has('badge') &&
                (spec.badgeFromBoard ? (
                  <Controller
                    control={control}
                    name={`${path}.badge`}
                    render={({ field }) => (
                      <LeaderSelect
                        id={id('badge')}
                        label={spec.badgeLabel ?? 'Líder'}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        options={leaders.options}
                        isLoading={leaders.isLoading}
                        error={error?.badge?.message}
                      />
                    )}
                  />
                ) : (
                  <Input id={id('badge')} label={spec.badgeLabel ?? 'Etiqueta'} error={error?.badge?.message} {...register(`${path}.badge`)} />
                ))}
              {has('url') && <Input id={id('url')} label="Enlace" placeholder="/noticias o https://…" error={error?.url?.message} {...register(`${path}.url`)} />}
              {has('icon') && <Select id={id('icon')} label="Icono" options={ICON_OPTIONS} error={error?.icon?.message} {...register(`${path}.icon`)} />}
            </div>
            {has('image') && (
              <Controller
                control={control}
                name={`${path}.image`}
                render={({ field }) => <ImageUploadField label={spec.imageVariant === 'cover' ? 'Foto (opcional)' : 'Imagen'} variant={spec.imageVariant ?? 'logo'} value={field.value} onChange={field.onChange} name={item.title} error={error?.image?.message} />}
              />
            )}
            {has('description') && <Textarea id={id('description')} label="Descripción" rows={2} error={error?.description?.message} {...register(`${path}.description`)} />}
            {has('points') && (
              <Textarea id={id('points')} label="Responsabilidades (una por línea)" rows={3} error={error?.points?.message} {...register(`${path}.points`)} />
            )}
          </div>
        );
      })}
      {items.fields.length < MAX_ITEMS && (
        <Button type="button" variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => items.append({ title: '', description: '', url: '', image: '', icon: '', badge: '', points: '' })}>
          Añadir {spec.noun}
        </Button>
      )}
    </div>
  );
};

export default SectionItems;
