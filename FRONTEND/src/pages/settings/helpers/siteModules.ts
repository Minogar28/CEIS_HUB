import type { SectionIcon, SiteModule } from '@/types/site.types';

export type TextField = 'eyebrow' | 'title' | 'highlight' | 'subtitle' | 'body';
export type ItemField = 'description' | 'url' | 'icon' | 'image' | 'badge' | 'points';

export interface SectionSpec {
  label: string;
  fields: TextField[];
  /** Encabezado de página: no se puede ocultar. */
  fixed?: boolean;
  /** Aclara de dónde sale el resto del contenido. */
  hint?: string;
  items?: {
    noun: string;
    fields: ItemField[];
    badgeLabel?: string;
    /** La etiqueta se escoge entre la Junta Directiva y los representantes vigentes. */
    badgeFromBoard?: boolean;
    /** Foto ancha (momentos de la historia) en vez de emblema. */
    imageVariant?: 'logo' | 'cover';
  };
}

const header: SectionSpec = { label: 'Encabezado', fields: ['title', 'subtitle'], fixed: true };

export const MODULE_LABELS: Record<SiteModule, string> = {
  home: 'Inicio',
  news: 'Noticias',
  events: 'Eventos',
  calendar: 'Calendario',
  seedbeds: 'Semilleros',
  curriculum: 'Pensum',
  studyguide: 'Guía de estudio',
  about: 'Sobre el CEIS',
};

/** Páginas cuyas secciones se pueden reordenar. */
export const REORDERABLE: SiteModule[] = ['home', 'about'];

/** Qué campos usa cada sección; los demás existen en el contrato pero no se pintan. */
export const SECTION_SPECS: Record<SiteModule, Record<string, SectionSpec>> = {
  home: {
    hero: {
      label: 'Bienvenida',
      fields: ['eyebrow', 'title', 'highlight', 'subtitle'],
      hint: 'Le siguen las noticias más recientes en el carrusel. Los botones salen en este orden; el primero va resaltado.',
      items: { noun: 'botón', fields: ['url', 'icon'] },
    },
    events: { label: 'Próximos eventos', fields: ['title'], hint: 'Los eventos salen de Contenido → Eventos.' },
    news: {
      label: 'Noticias recientes',
      fields: ['eyebrow', 'title'],
      hint: 'Las noticias salen de Contenido → Noticias. La línea superior se muestra sobre cada noticia del carrusel.',
    },
    contact: {
      label: 'Invitación a contactar',
      fields: ['eyebrow', 'title', 'subtitle'],
      hint: 'Debajo se despliegan la oficina del CEIS (dirección, correo…) y el formulario: se editan en Sobre el CEIS → Ubicación y contacto.',
    },
  },
  news: {
    header,
    featured: { label: 'Carrusel de destacadas', fields: ['eyebrow'], hint: 'Muestra las noticias marcadas como destacadas.' },
  },
  events: { header },
  calendar: { header },
  seedbeds: { header },
  curriculum: { header },
  studyguide: { header },
  about: {
    hero: { label: 'Presentación', fields: ['title', 'subtitle'] },
    pillars: { label: 'Pilares', fields: ['title', 'subtitle'], items: { noun: 'pilar', fields: ['description', 'icon'] } },
    history: {
      label: 'Historia',
      fields: ['title', 'subtitle', 'body'],
      hint: 'Cuenta la historia del CEIS en el texto y, si quieres, añade momentos con fecha y foto: salen debajo en una línea de tiempo, en el orden en que los pongas. Sin texto ni momentos, la sección no aparece.',
      items: { noun: 'momento', fields: ['badge', 'description', 'image'], badgeLabel: 'Fecha o año (p. ej. 2019 o Marzo de 2021)', imageVariant: 'cover' },
    },
    board: { label: 'Junta Directiva', fields: ['title', 'subtitle'], hint: 'Los integrantes salen de Institucional → Junta Directiva.' },
    representatives: { label: 'Representantes por semestre', fields: ['title', 'subtitle'], hint: 'Se gestionan en Institucional → Junta Directiva.' },
    directorates: { label: 'Direcciones', fields: ['title', 'subtitle'], items: { noun: 'dirección', fields: ['description', 'image'] } },
    committees: {
      label: 'Comités',
      fields: ['title', 'subtitle'],
      hint: 'Crea tantos comités como necesites. Cada uno lleva su líder (de la Junta Directiva o de los representantes vigentes), una descripción y sus responsabilidades clave (una por línea).',
      items: { noun: 'comité', fields: ['badge', 'description', 'points'], badgeLabel: 'Líder', badgeFromBoard: true },
    },
    documents: { label: 'Documentos públicos', fields: ['title', 'subtitle'], hint: 'Publica los archivos desde Gestión documental con el icono del globo.' },
    contact: {
      label: 'Ubicación y contacto',
      fields: ['title', 'subtitle'],
      hint: 'La oficina del CEIS en campus, junto al formulario de contacto: aquí y en el inicio se despliega con el botón «Contactar al CEIS», cuya invitación se edita en Inicio → Invitación a contactar. Cada dato lleva título (p. ej. Correo oficial), texto e ícono.',
      items: { noun: 'dato', fields: ['description', 'icon'] },
    },
  },
};

export const TEXT_LABELS: Record<TextField, string> = {
  eyebrow: 'Texto superior',
  title: 'Título',
  highlight: 'Parte resaltada del título',
  subtitle: 'Descripción',
  body: 'Texto (deja una línea en blanco entre párrafos)',
};

export const ICON_LABELS: Record<SectionIcon, string> = {
  shield: 'Escudo',
  code: 'Código',
  users: 'Personas',
  book: 'Libro',
  calendar: 'Calendario',
  heart: 'Corazón',
  star: 'Estrella',
  megaphone: 'Megáfono',
  graduation: 'Birrete',
  lightbulb: 'Bombillo',
  mail: 'Correo',
  pin: 'Ubicación',
  phone: 'Teléfono',
  link: 'Enlace',
};
