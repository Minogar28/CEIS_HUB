import { BRAND, LOGO_LARGE_URL } from '@/config/brand';
import { initials, mediaUrl } from './media';

/** Datos del carné, iguales en pantalla, en el PNG exportado y en la cinta de "Sobre el CEIS". */
export interface Credential {
  name: string;
  title: string;
  photo?: string | null;
  idLabel: string;
  idValue: string;
  /** Periodo o año de vigencia. */
  period: string;
}

/** Medida de diseño; misma proporción que la tarjeta de Lanyard (1.6 × 2.25). */
export const CARD_WIDTH = 320;
export const CARD_HEIGHT = 450;
const SCALE = 3.2;
const FONT = '"Inter Variable", system-ui, sans-serif';

export const loadImage = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const image = new Image();
    // Sin CORS un servidor externo "mancharía" el lienzo y no se podría exportar
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

/** Parte un texto en las líneas que caben en `maxWidth`; si sobran, la última termina en puntos suspensivos. */
export function wrapText(measure: (text: string) => number, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of text.trim().split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (current && measure(next) > maxWidth) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);

  const fit = (line: string, force: boolean) => {
    if (!force && measure(line) <= maxWidth) return line;
    let cut = line;
    while (cut && measure(`${cut}…`) > maxWidth) cut = cut.slice(0, -1);
    return `${cut.trimEnd()}…`;
  };
  return lines.slice(0, maxLines).map((line, i) => fit(line, i === maxLines - 1 && lines.length > maxLines));
}

function createCard(rounded: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(CARD_WIDTH * SCALE);
  canvas.height = Math.round(CARD_HEIGHT * SCALE);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(SCALE, SCALE);
  if (rounded) {
    ctx.beginPath();
    ctx.roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 24);
    ctx.clip();
  }
  return { canvas, ctx };
}

/** Plancha metálica en los colores del escudo: base, reflejos diagonales y veta cepillada. */
function paintMetal(ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null) {
  const base = ctx.createLinearGradient(0, 0, CARD_WIDTH * 0.7, CARD_HEIGHT);
  base.addColorStop(0, '#0a2f52');
  base.addColorStop(0.45, BRAND.dark);
  base.addColorStop(0.8, '#15707f');
  base.addColorStop(1, '#0c4f63');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const sheen = ctx.createLinearGradient(0, CARD_HEIGHT * 0.15, CARD_WIDTH, CARD_HEIGHT * 0.75);
  sheen.addColorStop(0, 'rgb(255 255 255 / 0)');
  sheen.addColorStop(0.36, 'rgb(255 255 255 / 0.02)');
  sheen.addColorStop(0.46, 'rgb(190 240 245 / 0.2)');
  sheen.addColorStop(0.54, 'rgb(255 255 255 / 0.03)');
  sheen.addColorStop(1, 'rgb(255 255 255 / 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Veta con semilla fija: dos exportaciones del mismo carné son idénticas
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < CARD_HEIGHT; y += 0.8) {
    ctx.fillStyle = `rgb(255 255 255 / ${(random() * 0.035).toFixed(3)})`;
    ctx.fillRect(0, y, CARD_WIDTH, 0.4);
  }

  if (logo) {
    ctx.globalAlpha = 0.09;
    ctx.drawImage(logo, CARD_WIDTH - 190, CARD_HEIGHT - 215, 270, 270);
    ctx.globalAlpha = 1;
  }
}

function paintPhoto(ctx: CanvasRenderingContext2D, image: HTMLImageElement | null, name: string, x: number, y: number, size: number) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 16);
  ctx.save();
  ctx.clip();
  if (image) {
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    // Se recorta más arriba del centro: en un retrato la cara está ahí
    const top = (image.naturalHeight - side) * 0.25;
    ctx.drawImage(image, (image.naturalWidth - side) / 2, top, side, side, x, y, size, size);
  } else {
    ctx.fillStyle = 'rgb(255 255 255 / 0.12)';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 ${size * 0.34}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials(name), x + size / 2, y + size / 2);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgb(255 255 255 / 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export async function drawCredential(data: Credential, { rounded = true } = {}): Promise<HTMLCanvasElement | null> {
  const photoUrl = mediaUrl(data.photo);
  const [logo, photo] = await Promise.all([
    loadImage(LOGO_LARGE_URL),
    photoUrl ? loadImage(photoUrl) : Promise.resolve(null),
    document.fonts?.load(`600 24px ${FONT}`).catch(() => []),
  ]);
  const card = createCard(rounded);
  if (!card) return null;
  const { canvas, ctx } = card;
  const left = 22;
  const inner = CARD_WIDTH - left * 2;
  paintMetal(ctx, logo);

  if (logo) ctx.drawImage(logo, left, 30, 44, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText('CEIS', left + 54, 49);
  ctx.fillStyle = 'rgb(255 255 255 / 0.8)';
  ctx.font = `400 11px ${FONT}`;
  ctx.fillText('Universidad de Cartagena', left + 54, 66);

  paintPhoto(ctx, photo, data.name, left, 98, 148);

  ctx.font = `600 24px ${FONT}`;
  const nameLines = wrapText((t) => ctx.measureText(t).width, data.name, inner, 2);
  ctx.font = `500 13px ${FONT}`;
  const titleLines = wrapText((t) => ctx.measureText(t).width, data.title, inner, 2);
  // El bloque crece hacia arriba desde el pie para no pisarlo
  let y = 384 - (nameLines.length * 27 + titleLines.length * 17);
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 24px ${FONT}`;
  for (const line of nameLines) ctx.fillText(line, left, (y += 27));
  ctx.fillStyle = '#a5ece4';
  ctx.font = `500 13px ${FONT}`;
  for (const line of titleLines) ctx.fillText(line, left, (y += 18));

  const column = (label: string, value: string, x: number, align: CanvasTextAlign) => {
    ctx.textAlign = align;
    ctx.fillStyle = 'rgb(255 255 255 / 0.75)';
    ctx.font = `400 11px ${FONT}`;
    ctx.fillText(label, x, 408);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 14px ${FONT}`;
    ctx.fillText(value, x, 426);
  };
  column(data.idLabel, data.idValue, left, 'left');
  column('Vigencia', data.period, CARD_WIDTH - left, 'right');
  ctx.textAlign = 'left';

  if (rounded) {
    ctx.strokeStyle = 'rgb(255 255 255 / 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(1, 1, CARD_WIDTH - 2, CARD_HEIGHT - 2, 23);
    ctx.stroke();
  }
  return canvas;
}

/** Reverso común: el escudo y el nombre del consejo. */
export async function drawCredentialBack(): Promise<HTMLCanvasElement | null> {
  const logo = await loadImage(LOGO_LARGE_URL);
  const card = createCard(false);
  if (!card) return null;
  const { canvas, ctx } = card;
  paintMetal(ctx, null);
  if (logo) ctx.drawImage(logo, 80, 110, 160, 160);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 15px ${FONT}`;
  ctx.fillText('Consejo Estudiantil de', CARD_WIDTH / 2, 316);
  ctx.fillText('Ingeniería de Sistemas', CARD_WIDTH / 2, 336);
  ctx.fillStyle = 'rgb(255 255 255 / 0.8)';
  ctx.font = `400 12px ${FONT}`;
  ctx.fillText('Universidad de Cartagena', CARD_WIDTH / 2, 358);
  return canvas;
}

/** Descarga el carné como PNG. */
export async function downloadCredential(data: Credential, fileName: string): Promise<void> {
  const canvas = await drawCredential(data);
  const blob = await new Promise<Blob | null>((resolve) => (canvas ? canvas.toBlob(resolve, 'image/png') : resolve(null)));
  if (!blob) throw new Error('No se pudo generar la imagen');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
