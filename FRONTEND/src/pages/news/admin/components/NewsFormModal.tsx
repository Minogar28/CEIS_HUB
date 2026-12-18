import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AttachmentsField } from '@/components/media/AttachmentsField';
import { ImageUploadField } from '@/components/media/ImageUploadField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/helpers/formErrors';
import { newsFormSchema, type NewsFormValues } from '@/helpers/validations/news.schema';
import type { NewsArticle } from '@/types/news.types';
import { useCatalogOptions } from '@/hooks/useCatalogs';

export interface NewsFormModalProps {
  /** null = creación. */
  article: NewsArticle | null;
  onClose: () => void;
  onSubmit: (values: NewsFormValues, pendingFiles: File[]) => Promise<void>;
}

const toFormValues = (article: NewsArticle | null): NewsFormValues =>
  article
    ? {
        title: article.title,
        category: article.category,
        author: { name: article.author.name, role: article.author.role, avatar: article.author.avatar ?? '' },
        excerpt: article.excerpt,
        content: article.content,
        imageUrl: article.imageUrl ?? '',
        isFeatured: Boolean(article.isFeatured),
        tags: article.tags.join(', '),
        links: (article.links ?? []).map((l) => `${l.label} | ${l.url}`).join('\n'),
      }
    : {
        title: '',
        category: '',
        author: { name: '', role: '', avatar: '' },
        excerpt: '',
        content: '',
        imageUrl: '',
        isFeatured: false,
        tags: '',
        links: '',
      };

export const NewsFormModal: React.FC<NewsFormModalProps> = ({ article, onClose, onSubmit }) => {
  const categoryOptions = useCatalogOptions('news_categories');
  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsFormSchema),
    defaultValues: toFormValues(article),
  });
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = async (values: NewsFormValues) => {
    try {
      await onSubmit(values, pendingFiles);
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar la noticia');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      dismissible={!isSubmitting}
      title={article ? 'Editar noticia' : 'Nueva noticia'}
      description="El tiempo de lectura se calcula automáticamente a partir del contenido."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit(submit)} isLoading={isSubmitting}>
            {article ? 'Guardar cambios' : 'Publicar noticia'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Título" error={errors.title?.message} {...register('title')} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label="Categoría"
            options={categoryOptions}
            placeholder={categoryOptions.length ? 'Selecciona' : 'Crea categorías en Catálogos'}
            error={errors.category?.message}
            {...register('category')}
          />
          <Input label="Autor" error={errors.author?.name?.message} {...register('author.name')} />
          <Input
            label="Cargo del autor"
            placeholder="Opcional"
            error={errors.author?.role?.message}
            {...register('author.role')}
          />
        </div>
        <Textarea label="Resumen" rows={2} error={errors.excerpt?.message} {...register('excerpt')} />
        <Textarea label="Contenido" rows={8} error={errors.content?.message} {...register('content')} />
        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImageUploadField
              variant="cover"
              label="Imagen de portada"
              value={field.value}
              onChange={field.onChange}
              error={errors.imageUrl?.message}
              hint="Se muestra en la tarjeta y en el detalle. PNG, JPG o WebP, máximo 5 MB."
            />
          )}
        />
        <Controller
          control={control}
          name="author.avatar"
          render={({ field }) => (
            <ImageUploadField
              label="Foto del autor"
              value={field.value}
              onChange={field.onChange}
              name={form.getValues('author.name')}
              error={errors.author?.avatar?.message}
            />
          )}
        />
        <Input
          label="Etiquetas"
          placeholder="Separadas por comas: Semilleros, IA"
          error={errors.tags?.message}
          {...register('tags')}
        />
        <Textarea
          label="Enlaces"
          rows={3}
          placeholder={'Uno por línea:\nFormulario de inscripción | https://…'}
          error={errors.links?.message}
          {...register('links')}
        />
        <AttachmentsField
          entity="news"
          entityId={article?.id}
          pending={pendingFiles}
          onPendingChange={setPendingFiles}
          disabled={isSubmitting}
        />
        <Controller
          control={control}
          name="isFeatured"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onChange={field.onChange}
              label="Destacada"
              description="Aparece primero y en el carrusel de inicio."
            />
          )}
        />
      </form>
    </Modal>
  );
};

export default NewsFormModal;
