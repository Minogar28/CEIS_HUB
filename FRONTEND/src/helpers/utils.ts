import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { normalizeText } from './text'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Convierte un texto en un identificador URL-safe (sin tildes ni simbolos). */
export function slugify(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Formatea bytes de forma legible: 842112 -> "822 KB". */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${i === 0 ? value : value.toFixed(1)} ${units[i]}`;
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Convierte 'AAAA-MM-DD' o un ISO completo en Date. Las fechas sin hora se leen en
 * hora local: `new Date('2026-08-28')` sería medianoche UTC, es decir el 27 en Colombia.
 */
export function parseDate(value: string): Date {
  const m = DATE_ONLY.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

/** Fecha ISO a formato local es-CO: "15 de enero de 2026". */
export function formatDate(iso?: string | null): string {
  if (!iso) return '-';
  const date = parseDate(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Para columnas estrechas: "25 dic 2026". */
export function formatShortDate(iso?: string | null): string {
  if (!iso) return '-';
  const date = parseDate(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/ de /g, ' ');
}

/** Fecha y hora cortas: "17 dic 2026, 3:20 p. m.". */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

/** Rango de fechas de un evento: "15 – 19 de septiembre de 2026" o una sola fecha. */
export function formatDateRange(start: string, end?: string | null): string {
  if (!end || end === start) return formatDate(start);
  const a = parseDate(start);
  const b = parseDate(end);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()} – ${formatDate(end)}`;
  }
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** Sube al inicio, p. ej. al cambiar de página en un listado. */
export const scrollToTop = (): void => window.scrollTo({ top: 0, behavior: 'smooth' });
