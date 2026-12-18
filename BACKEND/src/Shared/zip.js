const zlib = require('zlib');

/**
 * Lector mínimo de ZIP: directorio central y descompresión con tope. Sirve para
 * distinguir docx/xlsx/pptx (que son ZIP) y para cortar "zip bombs" antes de
 * entregar el archivo a una librería que lo descomprime entero en memoria.
 */
const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const EOCD_SIZE = 22;
const MAX_COMMENT = 0xffff;

class ZipError extends Error {}

const isZip = (buffer) => buffer.length >= 4 && [LOCAL, EOCD].includes(buffer.readUInt32LE(0));

/** Entradas del directorio central: { name, method, compressedSize, offset }. */
const readEntries = (buffer) => {
  const from = buffer.length - EOCD_SIZE;
  const until = Math.max(0, from - MAX_COMMENT);
  let end = -1;
  for (let i = from; i >= until; i -= 1) {
    if (buffer.readUInt32LE(i) === EOCD) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new ZipError('No es un ZIP válido');

  const count = buffer.readUInt16LE(end + 10);
  let cursor = buffer.readUInt32LE(end + 16);
  const entries = [];
  for (let i = 0; i < count; i += 1) {
    if (cursor + 46 > buffer.length || buffer.readUInt32LE(cursor) !== CENTRAL) throw new ZipError('Directorio ZIP dañado');
    const nameLength = buffer.readUInt16LE(cursor + 28);
    entries.push({
      name: buffer.toString('utf8', cursor + 46, cursor + 46 + nameLength),
      method: buffer.readUInt16LE(cursor + 10),
      compressedSize: buffer.readUInt32LE(cursor + 20),
      offset: buffer.readUInt32LE(cursor + 42),
    });
    cursor += 46 + nameLength + buffer.readUInt16LE(cursor + 30) + buffer.readUInt16LE(cursor + 32);
  }
  return entries;
};

/**
 * Descomprime cada entrada con un presupuesto global de bytes. No se fía del
 * tamaño declarado en las cabeceras (un atacante puede falsearlo): zlib aborta
 * en cuanto la salida real supera lo que queda del presupuesto.
 */
const assertSafeZip = (buffer, { maxBytes, maxEntries }) => {
  const entries = readEntries(buffer);
  if (entries.length > maxEntries) throw new ZipError('El archivo contiene demasiados elementos');
  let remaining = maxBytes;
  for (const entry of entries) {
    if (entry.offset + 30 > buffer.length || buffer.readUInt32LE(entry.offset) !== LOCAL) throw new ZipError('Entrada ZIP dañada');
    const start = entry.offset + 30 + buffer.readUInt16LE(entry.offset + 26) + buffer.readUInt16LE(entry.offset + 28);
    const data = buffer.subarray(start, start + entry.compressedSize);
    let size = data.length;
    if (entry.method === 8 && data.length) {
      try {
        size = zlib.inflateRawSync(data, { maxOutputLength: Math.max(1, remaining) }).length;
      } catch (error) {
        throw new ZipError(error.code === 'ERR_BUFFER_TOO_LARGE' ? 'El contenido descomprimido es demasiado grande' : 'Entrada ZIP dañada');
      }
    } else if (entry.method !== 0 && entry.method !== 8) {
      throw new ZipError('Compresión no admitida');
    }
    remaining -= size;
    if (remaining < 0) throw new ZipError('El contenido descomprimido es demasiado grande');
  }
};

module.exports = { isZip, readEntries, assertSafeZip, ZipError };
