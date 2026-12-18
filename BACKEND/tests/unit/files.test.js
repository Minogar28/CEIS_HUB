const zlib = require('zlib');
const ExcelJS = require('exceljs');
const { detectMimeType } = require('../../src/Shared/files');
const { stripImageMetadata } = require('../../src/Shared/imageMetadata');
const { assertSafeZip, ZipError } = require('../../src/Shared/zip');
const sheet = require('../../src/Integrations/excel/curriculumSheet');

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** ZIP mínimo. `declaredSize` permite mentir sobre el tamaño real. */
const makeZip = (files) => {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data, declaredSize = data.length } of files) {
    const packed = zlib.deflateRawSync(data, { level: 9 });
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(declaredSize, 22);
    local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(declaredSize, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, Buffer.from(name), packed);
    centrals.push(central, Buffer.from(name));
    offset += 30 + name.length + packed.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
};

describe('detectMimeType', () => {
  it('reconoce los formatos por su firma e ignora lo declarado', () => {
    expect(detectMimeType(Buffer.from('%PDF-1.7 …'), 'image/png')).toBe('application/pdf');
    expect(detectMimeType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'text/plain')).toBe('image/jpeg');
    expect(detectMimeType(Buffer.from('RIFF\0\0\0\0WEBPVP8 ', 'latin1'), '')).toBe('image/webp');
    expect(detectMimeType(Buffer.from('RIFF\0\0\0\0WAVEfmt ', 'latin1'), 'image/webp')).toBeNull();
  });

  it('distingue Word, Excel y ZIP por su contenido', async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.addWorksheet('Hoja');
    expect(detectMimeType(Buffer.from(await workbook.xlsx.writeBuffer()), DOCX)).toBe(XLSX);
    const x = Buffer.from('x');
    expect(detectMimeType(makeZip([{ name: '[Content_Types].xml', data: x }, { name: 'word/document.xml', data: x }]), XLSX)).toBe(DOCX);
    expect(detectMimeType(makeZip([{ name: 'notas.txt', data: x }]), DOCX)).toBe('application/zip');
    expect(detectMimeType(Buffer.from('PK\x03\x04 roto', 'latin1'), 'application/zip')).toBeNull();
  });

  it('solo acepta texto si lo parece, y no acepta ejecutables', () => {
    expect(detectMimeType(Buffer.from('a,b\n1,2'), 'text/csv')).toBe('text/csv');
    expect(detectMimeType(Buffer.from('a,b\n1,2'), 'application/pdf')).toBeNull();
    expect(detectMimeType(Buffer.from('MZ no es texto'), 'text/plain')).toBeNull();
    expect(detectMimeType(Buffer.from('a\0b'), 'text/plain')).toBeNull();
    expect(detectMimeType(Buffer.alloc(0), 'image/png')).toBeNull();
  });
});

describe('stripImageMetadata', () => {
  const segment = (marker, body) => {
    const header = Buffer.from([0xff, marker, 0, 0]);
    header.writeUInt16BE(body.length + 2, 2);
    return Buffer.concat([header, body]);
  };
  /** EXIF con orientación 6 (girada) y un texto que hace de ubicación. */
  const exif = Buffer.concat([
    Buffer.from('Exif\0\0', 'latin1'),
    Buffer.from([0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0]),
    Buffer.from('GPS 10.3910 -75.4794'),
  ]);

  it('JPEG: quita EXIF, XMP y comentarios; conserva imagen, perfil de color y orientación', () => {
    const jfif = segment(0xe0, Buffer.from('JFIF\0'));
    const icc = segment(0xe2, Buffer.from('ICC_PROFILE\0'));
    const scan = Buffer.from([0xff, 0xda, 0, 2, 1, 2, 3, 0xff, 0xd9]);
    const photo = Buffer.concat([Buffer.from([0xff, 0xd8]), jfif, segment(0xe1, exif), icc, segment(0xfe, Buffer.from('comentario')), scan]);
    const clean = stripImageMetadata(photo, 'image/jpeg');
    const asText = clean.toString('latin1');
    expect(asText).not.toMatch(/GPS|comentario/);
    expect(asText).toMatch(/JFIF/);
    expect(asText).toMatch(/ICC_PROFILE/);
    expect(clean.subarray(-scan.length)).toEqual(scan);
    // La orientación sobrevive en un EXIF mínimo, y limpiar dos veces no cambia nada
    expect(asText).toMatch(/Exif/);
    expect(stripImageMetadata(clean, 'image/jpeg')).toEqual(clean);
  });

  it('PNG: quita eXIf y textos', () => {
    const chunk = (type, data) => {
      const size = Buffer.alloc(4);
      size.writeUInt32BE(data.length);
      return Buffer.concat([size, Buffer.from(type), data, Buffer.alloc(4)]);
    };
    const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const base = [signature, chunk('IHDR', Buffer.alloc(13)), chunk('IDAT', Buffer.from('datos')), chunk('IEND', Buffer.alloc(0))];
    const dirty = Buffer.concat([base[0], base[1], chunk('eXIf', exif), chunk('tEXt', Buffer.from('Autor')), base[2], base[3]]);
    expect(stripImageMetadata(dirty, 'image/png')).toEqual(Buffer.concat(base));
  });

  it('WebP: quita EXIF/XMP, corrige el tamaño y los indicadores', () => {
    const chunk = (type, data) => {
      const size = Buffer.alloc(4);
      size.writeUInt32LE(data.length);
      return Buffer.concat([Buffer.from(type), size, data, Buffer.alloc(data.length % 2)]);
    };
    const build = (chunks) => {
      const body = Buffer.concat(chunks);
      const header = Buffer.from('RIFF\0\0\0\0WEBP', 'latin1');
      header.writeUInt32LE(body.length + 4, 4);
      return Buffer.concat([header, body]);
    };
    const vp8x = (flags) => chunk('VP8X', Buffer.from([flags, 0, 0, 0, 1, 0, 0, 1, 0, 0]));
    const image = chunk('VP8 ', Buffer.from('abc'));
    expect(stripImageMetadata(build([vp8x(0x1c), image, chunk('EXIF', exif), chunk('XMP ', Buffer.from('x'))]), 'image/webp')).toEqual(build([vp8x(0x10), image]));
  });

  it('una estructura que no entiende se devuelve igual', () => {
    const broken = Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff, 1]);
    expect(stripImageMetadata(broken, 'image/jpeg')).toEqual(broken);
  });
});

describe('límite de descompresión', () => {
  const limits = { maxBytes: 1024 * 1024, maxEntries: 5 };

  it('corta una bomba aunque mienta sobre su tamaño', () => {
    const bomb = makeZip([{ name: 'xl/workbook.xml', data: Buffer.alloc(5 * 1024 * 1024), declaredSize: 10 }]);
    expect(bomb.length).toBeLessThan(20 * 1024);
    expect(() => assertSafeZip(bomb, limits)).toThrow(ZipError);
  });

  it('suma todas las entradas y limita su número', () => {
    const half = { data: Buffer.alloc(600 * 1024) };
    expect(() => assertSafeZip(makeZip([{ name: 'a', ...half }]), limits)).not.toThrow();
    expect(() => assertSafeZip(makeZip([{ name: 'a', ...half }, { name: 'b', ...half }]), limits)).toThrow(/grande/);
    expect(() => assertSafeZip(makeZip(Array.from({ length: 6 }, (_, i) => ({ name: `f${i}`, data: Buffer.from('x') }))), limits)).toThrow(/demasiados/);
  });

  it('la plantilla propia pasa y una bomba .xlsx da un error legible', async () => {
    const template = Buffer.from(await sheet.buildTemplate([]));
    await expect(sheet.parse(template)).resolves.toEqual([]);
    const bomb = makeZip([{ name: 'xl/workbook.xml', data: Buffer.alloc(30 * 1024 * 1024) }]);
    await expect(sheet.parse(bomb)).rejects.toThrow(/demasiado grande/);
  });
});
