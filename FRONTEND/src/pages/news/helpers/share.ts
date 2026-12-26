import { detailPath } from '@/helpers/contentDetail';
import { toast } from 'sonner';
import { ROUTES } from '@/routes/routes';
import type { NewsArticle } from '@/types/news.types';

/** Menú de compartir del dispositivo o, si no existe, copia el enlace. */
export async function shareArticle(article: NewsArticle): Promise<void> {
  const url = `${window.location.origin}${detailPath(ROUTES.news, article)}`;
  if (navigator.share) {
    await navigator.share({ title: article.title, text: article.excerpt, url }).catch(() => {});
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success('¡Enlace copiado al portapapeles!');
  } catch {
    toast.error('No se pudo copiar el enlace.');
  }
}
