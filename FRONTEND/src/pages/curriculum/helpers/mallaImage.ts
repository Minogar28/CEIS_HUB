import { BRAND, LOGO_LARGE_URL } from '@/config/brand';
import { loadImage, wrapText } from '@/helpers/credentialImage';
import type { AreaInfo } from '../hooks/useAreas';
import { HEADER_H, NODE_H, NODE_W, type MallaLayout } from './malla';

const SCALE = 2;
const MARGIN = 40;
const TOP = 104;
const LEGEND_H = 64;
const FONT = '"Inter Variable", system-ui, sans-serif';
const INK = '#0f172a';
const MUTED = '#475569';
const LINE = '#94a3b8';

export interface MallaImageInfo {
  title: string;
  subtitle: string;
  passed?: Set<string>;
  /** Áreas del catálogo por clave, y las que van en la leyenda. */
  areas: Map<string, AreaInfo>;
  legend: AreaInfo[];
}

/** La malla completa en PNG, siempre en tema claro para imprimirla. */
export async function drawMalla(layout: MallaLayout, info: MallaImageInfo): Promise<HTMLCanvasElement | null> {
  const [logo] = await Promise.all([loadImage(LOGO_LARGE_URL), document.fonts?.load(`600 13px ${FONT}`).catch(() => [])]);
  const width = layout.width + MARGIN * 2;
  // Leyenda: ~7 px por carácter a 12 px; una línea extra por cada vez que no cabe a lo ancho
  const legendWidth = info.legend.reduce((w, a) => w + 32 + a.name.length * 7, 0);
  const legendLines = Math.max(1, Math.ceil(legendWidth / Math.max(layout.width, 1)));
  const height = TOP + layout.height + LEGEND_H + (legendLines - 1) * 22 + MARGIN;
  const canvas = document.createElement('canvas');
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (logo) ctx.drawImage(logo, MARGIN, 28, 52, 52);
  ctx.fillStyle = INK;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText(info.title, MARGIN + 66, 52);
  ctx.fillStyle = MUTED;
  ctx.font = `400 13px ${FONT}`;
  ctx.fillText(info.subtitle, MARGIN + 66, 73);

  ctx.translate(MARGIN, TOP);

  // Flechas debajo de las tarjetas
  ctx.strokeStyle = LINE;
  ctx.fillStyle = LINE;
  ctx.lineWidth = 1.5;
  for (const link of layout.links) {
    ctx.stroke(new Path2D(link.path));
    const [x, y] = link.points[link.points.length - 1];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y - 4.5);
    ctx.lineTo(x - 8, y + 4.5);
    ctx.fill();
  }

  for (const column of layout.columns) {
    ctx.fillStyle = BRAND.dark;
    ctx.beginPath();
    ctx.roundRect(column.x, 0, NODE_W, HEADER_H - 8, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 14px ${FONT}`;
    ctx.fillText(`Semestre ${column.semester}`, column.x + 14, 21);
    ctx.fillStyle = 'rgb(255 255 255 / 0.8)';
    ctx.font = `400 11px ${FONT}`;
    ctx.fillText(`${column.credits} créditos · ${column.count} materias`, column.x + 14, 38);
  }

  for (const { subject, x, y } of layout.nodes) {
    const passed = info.passed?.has(subject.code);
    const area = info.areas.get(subject.area);
    ctx.fillStyle = passed ? '#ecfdf5' : '#ffffff';
    ctx.strokeStyle = passed ? '#059669' : '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, NODE_W - 1, NODE_H - 1, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = `600 13px ${FONT}`;
    wrapText((t) => ctx.measureText(t).width, subject.name, NODE_W - 24, 2).forEach((line, i) => ctx.fillText(line, x + 12, y + 22 + i * 17));

    ctx.fillStyle = area?.color ?? LINE;
    ctx.beginPath();
    ctx.arc(x + 16, y + 73, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = MUTED;
    ctx.font = `400 11px ${FONT}`;
    ctx.fillText(wrapText((t) => ctx.measureText(t).width, area?.name ?? subject.areaLabel, NODE_W - 37, 1)[0] ?? '', x + 25, y + 77);
    ctx.fillText(`${subject.code} · ${subject.credits} cr${passed ? ' · Aprobada' : ''}`, x + 12, y + 94);
  }

  // Leyenda de áreas
  ctx.translate(0, layout.height + 32);
  let lx = 0;
  ctx.font = `400 12px ${FONT}`;
  for (const area of info.legend) {
    // Pasa a otra línea si no cabe en el ancho de la malla
    if (lx > 0 && lx + 16 + ctx.measureText(area.name).width > layout.width) {
      lx = 0;
      ctx.translate(0, 22);
    }
    ctx.fillStyle = area.color;
    ctx.beginPath();
    ctx.arc(lx + 5, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = MUTED;
    ctx.fillText(area.name, lx + 16, 4);
    lx += 32 + ctx.measureText(area.name).width;
  }
  return canvas;
}

export async function downloadMalla(layout: MallaLayout, info: MallaImageInfo, fileName: string): Promise<void> {
  const canvas = await drawMalla(layout, info);
  const blob = await new Promise<Blob | null>((resolve) => (canvas ? canvas.toBlob(resolve, 'image/png') : resolve(null)));
  if (!blob) throw new Error('No se pudo generar la imagen');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
