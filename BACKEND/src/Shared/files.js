const path = require('path');
const crypto = require('crypto');
const config = require('../Config');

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
/** Adjuntos de noticias, eventos y semilleros: PDF y documentos de Office. */
const ATTACHMENT_MIME_TYPES = ACCEPTED_MIME_TYPES.filter((m) => m === 'application/pdf' || LEGACY_OFFICE.includes(m) || OOXML.includes(m));

const PREVIEWABLE = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'text/plain', 'text/csv'];

/**
 * Determina el MIME REAL a partir de la firma binaria (magic numbers), no del
 * header ni de la extensión. Devuelve null si no es un tipo permitido.
 */
const detectMimeType = async (buffer, declaredMime) => {
  const { fromBuffer } = require('file-type'); // eslint-disable-line global-require
  const detected = await fromBuffer(buffer);

  if (!detected) {
    // Texto plano no tiene firma: se acepta solo si lo declara y no contiene bytes nulos
    if (TEXT.includes(declaredMime) && !buffer.subarray(0, 8192).includes(0)) return declaredMime;
    return null;
  }
  if (detected.mime === 'application/x-cfb') return LEGACY_OFFICE.includes(declaredMime) ? declaredMime : null;
  // OOXML es un zip: file-type distingue docx/xlsx/pptx; si solo ve zip se respeta el declarado OOXML
  if (detected.mime === 'application/zip' && OOXML.includes(declaredMime)) return declaredMime;
  return ACCEPTED_MIME_TYPES.includes(detected.mime) ? detected.mime : null;
};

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
  ATTACHMENT_MIME_TYPES,
  detectMimeType,
  sanitizeFileName,
  contentDisposition,
  signedPreviewPath,
  verifyPreviewSignature,
};
