import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/helpers/formErrors';
import { newsFormSchema, type NewsFormValues } from '@/helpers/validations/news.schema';
import type { NewsArticle } from '@/types/news.types';
import { NEWS_CATEGORIES } from '../../helpers/news';

export interface NewsFormModalProps {
  /** null = creación. */
  article: NewsArticle | null;
  onClose: () => void;
  onSubmit: (values: NewsFormValues) => Promise<void>;
}

const CATEGORY_OPTIONS = NEWS_CATEGORIES.filter((c) => c !== 'Todas').map((c) => ({
  value: c,
  label: c,
}));

const toFormValues = (article: NewsArticle | null): NewsFormValues =>
  article
    ? {
        title: article.title,
        category: article.category === 'Todas' ? 'CEIS' : article.category,
        author: { name: article.author.name, role: article.author.role },
        excerpt: article.excerpt,
        content: article.content,
        imageUrl: article.imageUrl ?? '',
        isFeatured: Boolean(article.isFeatured),
        tags: article.tags.join(', '),
        links: (article.links ?? []).map((l) => `${l.label} | ${l.url}`).join('\n'),
      }
    : {
        title: '',
        category: 'CEIS',
        author: { name: '', role: '' },
        excerpt: '',
        content: '',
        imageUrl: '',
        isFeatured: false,
        tags: '',
        links: '',
      };

export const NewsFormModal: React.FC<NewsFormModalProps> = ({ article, onClose, onSubmit }) => {
  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsFormSchema),
    defaultValues: toFormValues(article),
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = async (values: NewsFormValues) => {
    try {
      await onSubmit(values);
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
            options={CATEGORY_OPTIONS}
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
        <Input
          label="Imagen de portada (URL)"
          placeholder="https://…"
          error={errors.imageUrl?.message}
          {...register('imageUrl')}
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
