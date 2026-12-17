import { useState } from 'react';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { createNews, deleteNews, listNews, updateNews, type ListNewsParams } from '@/services/news.service';
import { ApiError } from '@/helpers/apiError';
import { splitList } from '@/helpers/formErrors';
import { parseLinks, type NewsFormValues } from '@/helpers/validations/news.schema';
import type { NewsArticle, NewsPayload } from '@/types/news.types';

const toPayload = (values: NewsFormValues): NewsPayload => ({
  title: values.title,
  category: values.category,
  author: { name: values.author.name, role: values.author.role },
  excerpt: values.excerpt,
  content: values.content,
  imageUrl: values.imageUrl || undefined,
  isFeatured: values.isFeatured,
  tags: splitList(values.tags),
  links: parseLinks(values.links),
});

/** Listado paginado + CRUD de noticias del panel. */
export function useNewsAdmin() {
  const list = usePaginatedList<NewsArticle, ListNewsParams>(listNews, {
    sortBy: 'publishedAt',
    sortDir: 'desc',
    category: 'all',
  });
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<NewsArticle | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  const submit = async (values: NewsFormValues) => {
    const payload = toPayload(values);
    if (editing) {
      // imageUrl vacío al editar = quitar la imagen
      await updateNews(editing.id, { ...payload, imageUrl: values.imageUrl || '' });
      toast.success('Noticia actualizada');
    } else {
      await createNews(payload);
      toast.success('Noticia publicada');
    }
    closeForm();
    list.refresh();
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteNews(pendingDelete.id);
      toast.success('Noticia eliminada');
      setPendingDelete(null);
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar la noticia');
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    list,
    editing,
    isCreating,
    pendingDelete,
    isDeleting,
    setEditing,
    setIsCreating,
    setPendingDelete,
    submit,
    remove,
    closeForm,
  };
}
