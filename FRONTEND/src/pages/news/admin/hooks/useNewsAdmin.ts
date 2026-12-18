import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useCrudResource } from '@/hooks/useCrudResource';
import { uploadPendingAttachments } from '@/services/media.service';
import { createNews, deleteNews, listNews, updateNews, type ListNewsParams } from '@/services/news.service';
import { splitList } from '@/helpers/formErrors';
import { parseLinks, type NewsFormValues } from '@/helpers/validations/news.schema';
import type { NewsArticle, NewsPayload } from '@/types/news.types';

const toPayload = (values: NewsFormValues): NewsPayload => ({
  title: values.title,
  category: values.category,
  author: { name: values.author.name, role: values.author.role, avatar: values.author.avatar || undefined },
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
  const crud = useCrudResource<NewsArticle>({
    destroy: (article) => deleteNews(article.id),
    onDeleted: list.refresh,
    deletedMessage: () => 'Noticia eliminada',
    deleteErrorMessage: 'No se pudo eliminar la noticia',
  });
  const { editing, closeForm } = crud;

  const submit = async (values: NewsFormValues, pendingFiles: File[] = []) => {
    const payload = toPayload(values);
    if (editing) {
      // Vacío al editar = quitar la imagen
      await updateNews(editing.id, {
        ...payload,
        imageUrl: values.imageUrl || '',
        author: { ...payload.author, avatar: values.author.avatar || '' },
      });
      toast.success('Noticia actualizada');
    } else {
      const created = await createNews(payload);
      const failed = pendingFiles.length ? await uploadPendingAttachments('news', created.id, pendingFiles) : 0;
      if (failed) toast.warning(`Noticia publicada, pero ${failed} adjunto(s) no se pudieron subir. Edítala para reintentar.`);
      else toast.success('Noticia publicada');
    }
    closeForm();
    list.refresh();
  };

  return { ...crud, list, submit };
}
