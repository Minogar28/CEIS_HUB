import React from 'react';
import { useFieldArray, useForm, type Control, type UseFormRegister, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Skeleton } from '@/components/ui/Skeleton';
import { applyServerErrors } from '@/helpers/formErrors';
import { footerFormSchema, type FooterFormValues } from '@/helpers/validations/site.schema';
import { setSiteFooter, useSiteFooter } from '@/hooks/useSiteFooter';
import { updateFooter } from '@/services/site.service';
import type { SiteFooter } from '@/types/site.types';

const toForm = (f: SiteFooter): FooterFormValues => ({ ...f, whatsappUrl: f.whatsappUrl ?? '', addressLines: f.addressLines.map((value) => ({ value })) });
const fromForm = (v: FooterFormValues): SiteFooter => ({
  ...v,
  addressLines: v.addressLines.map((l) => l.value).filter(Boolean),
});

const iconButton = 'p-2';

const ColumnLinks: React.FC<{
  index: number;
  control: Control<FooterFormValues>;
  register: UseFormRegister<FooterFormValues>;
  errors: FieldErrors<FooterFormValues>;
}> = ({ index, control, register, errors }) => {
  const links = useFieldArray({ control, name: `columns.${index}.links` });
  return (
    <div className="space-y-2">
      {links.fields.map((field, j) => (
        <div key={field.id} className="flex items-start gap-2">
          <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
            <Input aria-label="Texto del enlace" placeholder="Texto" error={errors.columns?.[index]?.links?.[j]?.label?.message} {...register(`columns.${index}.links.${j}.label`)} />
            <Input aria-label="Dirección del enlace" placeholder="/noticias o https://…" error={errors.columns?.[index]?.links?.[j]?.url?.message} {...register(`columns.${index}.links.${j}.url`)} />
          </div>
          <Button type="button" variant="ghost" size="sm" className={iconButton} title="Subir" disabled={j === 0} onClick={() => links.move(j, j - 1)}>
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" className={iconButton} title="Bajar" disabled={j === links.fields.length - 1} onClick={() => links.move(j, j + 1)}>
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" className={`${iconButton} hover:text-rose-600`} title="Quitar enlace" onClick={() => links.remove(j)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      {links.fields.length < 8 && (
        <Button type="button" variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => links.append({ label: '', url: '' })}>
          Enlace
        </Button>
      )}
    </div>
  );
};

/** Editor del pie de página público (solo con settings.update). Espera a tener lo guardado en la BD. */
export const FooterEditor: React.FC = () => {
  const footer = useSiteFooter();
  if (!footer) return <Skeleton className="h-64 rounded-xl" />;
  return <FooterForm footer={footer} />;
};

const FooterForm: React.FC<{ footer: SiteFooter }> = ({ footer }) => {
  const form = useForm<FooterFormValues>({ resolver: zodResolver(footerFormSchema), values: toForm(footer) });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const columns = useFieldArray({ control, name: 'columns' });
  const address = useFieldArray({ control, name: 'addressLines' });

  const submit = async (values: FooterFormValues) => {
    try {
      setSiteFooter(await updateFooter(fromForm(values)));
      toast.success('Pie de página actualizado');
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar el pie de página');
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Textarea label="Descripción" rows={3} error={errors.description?.message} {...register('description')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-medium text-fg">Dirección</p>
          {address.fields.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <Input aria-label={`Línea ${i + 1} de la dirección`} {...register(`addressLines.${i}.value`)} />
              <Button type="button" variant="ghost" size="sm" className={`${iconButton} hover:text-rose-600`} title="Quitar línea" onClick={() => address.remove(i)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {address.fields.length < 4 && (
            <Button type="button" variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => address.append({ value: '' })}>
              Línea
            </Button>
          )}
        </div>
        <Input label="Correo de contacto" type="email" placeholder="Opcional" error={errors.contactEmail?.message} {...register('contactEmail')} />
        <Input
          label="Canal oficial de WhatsApp"
          type="url"
          placeholder="https://whatsapp.com/channel/…"
          helperText="Con un enlace, el sitio muestra el botón “Únete al canal”. Vacío lo oculta."
          error={errors.whatsappUrl?.message}
          {...register('whatsappUrl')}
        />
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-fg">Columnas de enlaces</p>
        {columns.fields.map((field, i) => (
          <fieldset key={field.id} className="space-y-3 rounded-xl border border-border p-3">
            <div className="flex items-start gap-2">
              <Input aria-label="Título de la columna" placeholder="Título" error={errors.columns?.[i]?.title?.message} {...register(`columns.${i}.title`)} />
              <Button type="button" variant="ghost" size="sm" className={iconButton} title="Mover a la izquierda" disabled={i === 0} onClick={() => columns.move(i, i - 1)}>
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button type="button" variant="ghost" size="sm" className={`${iconButton} hover:text-rose-600`} title="Quitar columna" onClick={() => columns.remove(i)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <ColumnLinks index={i} control={control} register={register} errors={errors} />
          </fieldset>
        ))}
        {columns.fields.length < 3 && (
          <Button type="button" variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => columns.append({ title: '', links: [] })}>
            Columna
          </Button>
        )}
      </div>

      <Input label="Texto de derechos" helperText="{year} se reemplaza por el año actual." error={errors.copyright?.message} {...register('copyright')} />

      <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
        <Button type="button" variant="ghost" size="sm" leftIcon={<RotateCcw className="h-4 w-4" />} disabled={!isDirty} onClick={() => reset()}>
          Descartar cambios
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting} disabled={!isDirty}>
          Guardar pie de página
        </Button>
      </div>
    </form>
  );
};

export default FooterEditor;
