const path = require('path');
const crypto = require('crypto');
const config = require('../Config');
const { isZip, readEntries } = require('./zip');

/** Debe coincidir con ACCEPTED_MIME_TYPES de FRONTEND/src/types/documents.types.ts */
const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
  'text/csv',
  'application/zip',
];

const LEGACY_OFFICE = ['application/msword', 'application/vnd.ms-excel', 'application/vnd.ms-powerpoint'];
const OOXML = ACCEPTED_MIME_TYPES.filter((m) => m.includes('openxmlformats'));
const TEXT = ['text/plain', 'text/csv'];
/** Fotos de perfil, logos y portadas. */
const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const GIF_MIME_TYPE = 'image/gif';
/** Adjuntos de noticias, eventos y semilleros: PDF y documentos de Office. */
const ATTACHMENT_MIME_TYPES = ACCEPTED_MIME_TYPES.filter((m) => m === 'application/pdf' || LEGACY_OFFICE.includes(m) || OOXML.includes(m));

const PREVIEWABLE = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'text/plain', 'text/csv'];

const startsWith = (buffer, bytes, offset = 0) =>
  buffer.length >= offset + bytes.length && bytes.every((byte, i) => buffer[offset + i] === byte);

/** Carpeta que identifica cada formato OOXML dentro de su ZIP. */
const OOXML_FOLDERS = {
  'word/': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'xl/': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'ppt/': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

const detectZip = (buffer) => {
  let names;
  try {
    names = readEntries(buffer).map((e) => e.name);
  } catch {
    return null;
  }
  if (!names.includes('[Content_Types].xml')) return 'application/zip';
  const folder = Object.keys(OOXML_FOLDERS).find((prefix) => names.some((n) => n.startsWith(prefix)));
  return folder ? OOXML_FOLDERS[folder] : 'application/zip';
};

/**
 * Determina el MIME REAL a partir de la firma binaria (magic numbers), no del
 * header ni de la extensión. Devuelve null si no es un tipo permitido.
 */
const detectMimeType = (buffer, declaredMime) => {
  if (startsWith(buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'application/pdf'; // %PDF-
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) && startsWith(buffer, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'; // RIFF…WEBP
  // .doc, .xls y .ppt comparten contenedor (OLE): se respeta cuál de ellos declara
  if (startsWith(buffer, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return LEGACY_OFFICE.includes(declaredMime) ? declaredMime : null;
  if (isZip(buffer)) return detectZip(buffer);
  // El texto plano no tiene firma: se acepta solo si lo declara y no contiene bytes nulos ni cabecera de ejecutable
  const isExecutable = startsWith(buffer, [0x4d, 0x5a]) || startsWith(buffer, [0x7f, 0x45, 0x4c, 0x46]);
  if (TEXT.includes(declaredMime) && !isExecutable && !buffer.subarray(0, 8192).includes(0)) return declaredMime;
  return null;
};

/**
 * GIF por su firma. Va aparte de detectMimeType porque solo se admite como animación del
 * sitio: Documentos acepta todo lo que detectMimeType reconoce.
 */
const detectGif = (buffer) => (['GIF87a', 'GIF89a'].includes(buffer.toString('latin1', 0, 6)) ? GIF_MIME_TYPE : null);

/** Neutraliza path traversal, caracteres de control y nombres reservados. */
const sanitizeFileName = (name) => {
  const base = path.basename(String(name || '').replace(/\\/g, '/'));
  const clean = base
    .normalize('NFC')
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/g, '')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 200);
  return clean || 'archivo';
};

/** Content-Disposition seguro con nombre UTF-8 (RFC 5987). */
const contentDisposition = (type, name) => {
  const ascii = name.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '');
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
};

// ─── URLs firmadas de vida corta (previsualización sin cabecera Authorization) ──
const PREVIEW_TTL_SECONDS = 10 * 60;

const sign = (id, exp) =>
  crypto.createHmac('sha256', config.auth.jwtSecret).update(`preview:${id}:${exp}`).digest('base64url');

const signedPreviewPath = (id) => {
  const exp = Math.floor(Date.now() / 1000) + PREVIEW_TTL_SECONDS;
  return `/api/documents/${id}/preview?exp=${exp}&sig=${sign(id, exp)}`;
};

const verifyPreviewSignature = (id, exp, sig) => {
  if (!exp || !sig || Number(exp) < Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(id, Number(exp)));
  const received = Buffer.from(String(sig));
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
};

module.exports = {
  ACCEPTED_MIME_TYPES,
  PREVIEWABLE,
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  GIF_MIME_TYPE,
  ATTACHMENT_MIME_TYPES,
  detectMimeType,
  detectGif,
  sanitizeFileName,
  contentDisposition,
  signedPreviewPath,
  verifyPreviewSignature,
};
