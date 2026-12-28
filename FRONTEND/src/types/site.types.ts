/** Mismo contrato que BACKEND/src/Validators/siteSetting.js */
export interface FooterLink {
  label: string;
  /** Ruta interna ("/noticias"), URL https:// o mailto:. */
  url: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface SiteFooter {
  description: string;
  addressLines: string[];
  contactEmail: string;
  /** Canal o comunidad oficial de WhatsApp ('' = sin botón "Únete"). */
  whatsappUrl: string;
  columns: FooterColumn[];
  /** "{year}" se reemplaza por el año actual. */
  copyright: string;
}

// ─── Contenido de las páginas públicas (BACKEND/src/Shared/siteModules.js) ──

export type SiteModule = 'home' | 'news' | 'events' | 'calendar' | 'seedbeds' | 'curriculum' | 'studyguide' | 'about';

export const SECTION_ICONS = [
  'shield', 'code', 'users', 'book', 'calendar', 'heart', 'star',
  'megaphone', 'graduation', 'lightbulb', 'mail', 'pin', 'phone', 'link',
] as const;
export type SectionIcon = (typeof SECTION_ICONS)[number];

/** Elemento de una sección. Cada sección usa solo algunos campos; el resto va vacío. */
export interface SectionItem {
  title: string;
  description: string;
  url: string;
  image: string;
  icon: SectionIcon | '';
  badge: string;
  points: string[];
}

export interface SiteSection {
  key: string;
  visible: boolean;
  eyebrow: string;
  title: string;
  /** Parte del título resaltada en color. */
  highlight: string;
  subtitle: string;
  /** Texto largo; los saltos de línea separan los párrafos. */
  body: string;
  items: SectionItem[];
}

export type SiteModules = Record<SiteModule, SiteSection[]>;

/** Animación junto al logo (barra pública; en celulares, el pie). */
export interface SiteMascot {
  /** Clave de una incluida (config/mascots.ts), `ninguna` o la URL de uno de `gifs`. */
  selected: string;
  gifs: { image: string; name: string }[];
}

/** Foto de «Recuerdos»: eventos pasados y trabajo con los estudiantes. */
export interface MemoryPhoto {
  /** `/api/files/:id` */
  image: string;
  caption: string;
}
