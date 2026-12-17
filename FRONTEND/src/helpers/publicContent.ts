import { listNews } from '@/services/news.service';
import { listEvents } from '@/services/event.service';

/**
 * El contenido público (noticias y eventos) es pequeño: se trae una sola página
 * amplia y la búsqueda/filtrado ocurre en el cliente para responder al instante.
 * Si el volumen crece, basta con pasar `search`/`category`/`type` al backend,
 * que ya los soporta.
 */
export const PUBLIC_PAGE_SIZE = 100;

export const loadAllNews = () => listNews({ limit: PUBLIC_PAGE_SIZE }).then((r) => r.data);
export const loadAllEvents = () =>
  listEvents({ limit: PUBLIC_PAGE_SIZE, sortBy: 'startDate', sortDir: 'asc' }).then((r) => r.data);
