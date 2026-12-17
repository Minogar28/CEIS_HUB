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
  columns: FooterColumn[];
  /** "{year}" se reemplaza por el año actual. */
  copyright: string;
}
