/**
 * Quita los metadatos de una foto (EXIF con ubicación GPS, XMP, IPTC, comentarios)
 * sin recodificar: se copian los segmentos del formato y se omiten los informativos.
 * Se conservan el perfil de color y, en JPEG, la orientación (sin ella las fotos
 * de celular se verían giradas).
 */
const JPEG_SOI = 0xffd8;

/** Valor de la etiqueta Orientation (1-8) de un bloque EXIF, o null. */
const readOrientation = (segment) => {
  if (segment.toString('latin1', 0, 6) !== 'Exif\0\0') return null;
  const tiff = segment.subarray(6);
  if (tiff.length < 14) return null;
  const little = tiff.toString('latin1', 0, 2) === 'II';
  const u16 = (o) => (little ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
  const u32 = (o) => (little ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o));
  const ifd = u32(4);
  if (ifd + 2 > tiff.length) return null;
  const count = u16(ifd);
  for (let i = 0; i < count; i += 1) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > tiff.length) return null;
    if (u16(entry) === 0x0112) {
      const value = u16(entry + 8);
      return value >= 1 && value <= 8 ? value : null;
    }
  }
  return null;
};

/** Segmento APP1 cuyo único dato es la orientación. */
const orientationSegment = (orientation) => {
  const body = Buffer.alloc(32);
  body.write('Exif\0\0MM', 0, 'latin1');
  body.writeUInt16BE(42, 8);
  body.writeUInt32BE(8, 10); // primer IFD
  body.writeUInt16BE(1, 14); // una entrada
  body.writeUInt16BE(0x0112, 16);
  body.writeUInt16BE(3, 18); // SHORT
  body.writeUInt32BE(1, 20);
  body.writeUInt16BE(orientation, 24);
  const header = Buffer.from([0xff, 0xe1, 0, 0]);
  header.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([header, body]);
};

const cleanJpeg = (buffer) => {
  if (buffer.readUInt16BE(0) !== JPEG_SOI) return buffer;
  const head = [buffer.subarray(0, 2)];
  const kept = [];
  let orientation = null;
  let i = 2;
  while (i + 4 <= buffer.length) {
    if (buffer[i] !== 0xff) break;
    const marker = buffer[i + 1];
    if (marker === 0xff) {
      i += 1; // relleno
      continue;
    }
    if (marker === 0xda) break; // empieza la imagen comprimida: se copia tal cual
    const end = i + 2 + buffer.readUInt16BE(i + 2);
    if (end > buffer.length || end < i + 4) break;
    if (marker === 0xe1) orientation = orientation ?? readOrientation(buffer.subarray(i + 4, end));
    // APP1 (EXIF/XMP), APP3-APP13 salvo APP2 (perfil ICC) y APP14 (Adobe), APP15 y COM
    const isMetadata = marker === 0xfe || (marker >= 0xe1 && marker <= 0xef && marker !== 0xe2 && marker !== 0xee);
    if (!isMetadata) kept.push(buffer.subarray(i, end));
    i = end;
  }
  if (orientation && orientation !== 1) head.push(orientationSegment(orientation));
  return Buffer.concat([...head, ...kept, buffer.subarray(i)]);
};

const PNG_METADATA = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME']);

const cleanPng = (buffer) => {
  const parts = [buffer.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= buffer.length) {
    const end = i + 12 + buffer.readUInt32BE(i);
    if (end > buffer.length) break;
    const type = buffer.toString('latin1', i + 4, i + 8);
    if (!PNG_METADATA.has(type)) parts.push(buffer.subarray(i, end));
    if (type === 'IEND') return Buffer.concat(parts); // lo que venga después no es imagen
    i = end;
  }
  return Buffer.concat([...parts, buffer.subarray(i)]); // truncada
};

const VP8X_EXIF_XMP = 0x0c;

const cleanWebp = (buffer) => {
  const parts = [];
  let i = 12;
  while (i + 8 <= buffer.length) {
    const type = buffer.toString('latin1', i, i + 4);
    const size = buffer.readUInt32LE(i + 4);
    const end = Math.min(buffer.length, i + 8 + size + (size % 2));
    if (type === 'VP8X') {
      const chunk = Buffer.from(buffer.subarray(i, end));
      chunk[8] &= ~VP8X_EXIF_XMP; // ya no hay EXIF ni XMP que anunciar
      parts.push(chunk);
    } else if (type !== 'EXIF' && type !== 'XMP ') {
      parts.push(buffer.subarray(i, end));
    }
    i = end;
  }
  const body = Buffer.concat(parts);
  const header = Buffer.from(buffer.subarray(0, 12));
  header.writeUInt32LE(body.length + 4, 4);
  return Buffer.concat([header, body]);
};

const CLEANERS = { 'image/jpeg': cleanJpeg, 'image/png': cleanPng, 'image/webp': cleanWebp };

/** Devuelve la imagen sin metadatos. Desde el punto en que la estructura se rompe, copia el resto igual. */
const stripImageMetadata = (buffer, mimeType) => (CLEANERS[mimeType] ? CLEANERS[mimeType](buffer) : buffer);

module.exports = { stripImageMetadata };
