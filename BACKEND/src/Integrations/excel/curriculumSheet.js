const ExcelJS = require('exceljs');
const { normalize } = require('../../Shared/curriculum');
const { assertSafeZip, ZipError } = require('../../Shared/zip');

/** Columnas de la plantilla, en orden. `key` es el campo del DTO Subject. */
const COLUMNS = [
  { key: 'code', header: 'Código', width: 12, note: 'Único dentro del pensum. Ej: 101102' },
  { key: 'name', header: 'Nombre', width: 42 },
  { key: 'semester', header: 'Semestre', width: 10, note: 'Número del 1 al 12' },
  { key: 'credits', header: 'Créditos', width: 10, note: 'Número del 0 al 20' },
  { key: 'area', header: 'Área', width: 34, note: 'Elige de la lista (hoja Áreas)' },
  { key: 'prerequisites', header: 'Prerrequisitos', width: 22, note: 'Códigos separados por coma' },
  { key: 'isElective', header: 'Electiva', width: 10, note: 'Sí o No' },
  { key: 'description', header: 'Descripción', width: 60 },
  { key: 'syllabusSummary', header: 'Temas', width: 60, note: 'Separados por punto y coma (;)' },
];
const HEADER_ALIASES = {
  code: ['codigo', 'code', 'cod'],
  name: ['nombre', 'asignatura', 'materia', 'name'],
  semester: ['semestre', 'nivel', 'semester'],
  credits: ['creditos', 'credits'],
  area: ['area', 'area de conocimiento'],
  prerequisites: ['prerrequisitos', 'prerequisitos', 'requisitos', 'prerequisites'],
  isElective: ['electiva', 'es electiva', 'elective'],
  description: ['descripcion', 'description'],
  syllabusSummary: ['temas', 'contenidos', 'syllabus'],
};
const MAX_ROWS = 500;
/** Un .xlsx es un ZIP: 2 MB pueden descomprimirse en gigabytes. La plantilla llena ocupa menos de 2 MB. */
const UNZIPPED_LIMITS = { maxBytes: 20 * 1024 * 1024, maxEntries: 200 };

/** Valor de una celda de exceljs como texto plano (fórmulas, texto enriquecido, hipervínculos, fechas). */
const cellText = (value) => {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'object') {
    if (Array.isArray(value.richText)) return value.richText.map((r) => r.text).join('');
    if ('result' in value) return cellText(value.result);
    if ('text' in value) return cellText(value.text);
    return '';
  }
  return String(value).trim();
};

const splitList = (text, separator) =>
  text
    .split(separator)
    .map((t) => t.trim())
    .filter(Boolean);

class SheetFormatError extends Error {}

/**
 * Lee la primera hoja con encabezados reconocibles. Devuelve filas crudas
 * `{ row, values }` (row = número de fila en Excel) para que el service valide.
 */
const parse = async (buffer) => {
  const workbook = new ExcelJS.Workbook();
  try {
    assertSafeZip(buffer, UNZIPPED_LIMITS);
    await workbook.xlsx.load(buffer);
  } catch (error) {
    if (error instanceof ZipError) throw new SheetFormatError(`No se pudo leer el archivo: ${error.message.toLowerCase()}. Usa la plantilla en formato .xlsx.`);
    throw new SheetFormatError('No se pudo leer el archivo. Usa la plantilla en formato .xlsx.');
  }

  for (const sheet of workbook.worksheets) {
    // Busca la fila de encabezados en las primeras 10 filas
    for (let headerRow = 1; headerRow <= Math.min(10, sheet.rowCount); headerRow += 1) {
      const columns = {};
      sheet.getRow(headerRow).eachCell((cell, colNumber) => {
        const header = normalize(cellText(cell.value));
        const key = Object.keys(HEADER_ALIASES).find((k) => HEADER_ALIASES[k].includes(header));
        if (key && !columns[key]) columns[key] = colNumber;
      });
      if (!columns.code || !columns.name) continue;

      const missing = ['semester', 'credits', 'area'].filter((k) => !columns[k]);
      if (missing.length) {
        const names = missing.map((k) => COLUMNS.find((c) => c.key === k).header).join(', ');
        throw new SheetFormatError(`Faltan columnas obligatorias en la hoja "${sheet.name}": ${names}.`);
      }

      const rows = [];
      for (let r = headerRow + 1; r <= sheet.rowCount; r += 1) {
        const row = sheet.getRow(r);
        const get = (key) => (columns[key] ? cellText(row.getCell(columns[key]).value) : '');
        if (!get('code') && !get('name')) continue; // fila vacía
        if (rows.length >= MAX_ROWS) throw new SheetFormatError(`El archivo supera el máximo de ${MAX_ROWS} asignaturas.`);
        rows.push({
          row: r,
          values: {
            code: get('code'),
            name: get('name'),
            semester: get('semester'),
            credits: get('credits'),
            area: get('area'),
            prerequisites: splitList(get('prerequisites'), /[,;]/),
            isElective: ['si', 'sí', 'x', 'true', '1', 'yes'].includes(normalize(get('isElective'))),
            description: get('description'),
            syllabusSummary: splitList(get('syllabusSummary'), ';'),
          },
        });
      }
      return rows;
    }
  }
  throw new SheetFormatError('No se encontraron las columnas "Código" y "Nombre". Usa la plantilla.');
};

/** Plantilla .xlsx con lista desplegable de áreas y, si se pasan, las asignaturas actuales. */
/** `areas`: [{ key, name }] del catálogo; la columna Área ofrece sus nombres. */
const buildTemplate = async (subjects = [], areas = []) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CEIS HUB';
  const sheet = workbook.addWorksheet('Asignaturas', { views: [{ state: 'frozen', ySplit: 1 }] });
  sheet.columns = COLUMNS.map(({ key, header, width }) => ({ key, header, width }));

  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1C8793' } };
  header.alignment = { vertical: 'middle' };
  header.height = 22;
  COLUMNS.forEach((c, i) => {
    if (c.note) header.getCell(i + 1).note = c.note;
  });

  const areaNames = Object.fromEntries(areas.map((a) => [a.key, a.name]));
  const areaLabels = areas.map((a) => a.name);
  const areasSheet = workbook.addWorksheet('Áreas');
  areasSheet.columns = [{ header: 'Área', key: 'label', width: 36 }, { header: 'Clave', key: 'key', width: 12 }];
  areas.forEach((a) => areasSheet.addRow({ key: a.key, label: a.name }));
  areasSheet.getRow(1).font = { bold: true };

  subjects.forEach((s) =>
    sheet.addRow({
      code: s.code,
      name: s.name,
      semester: s.semester,
      credits: s.credits,
      area: areaNames[s.area] || s.area,
      prerequisites: (s.prerequisites || []).join(', '),
      isElective: s.isElective ? 'Sí' : 'No',
      description: s.description,
      syllabusSummary: (s.syllabusSummary || []).join('; '),
    })
  );

  const lastRow = Math.max(MAX_ROWS + 1, subjects.length + 1);
  const areaCol = COLUMNS.findIndex((c) => c.key === 'area') + 1;
  const electiveCol = COLUMNS.findIndex((c) => c.key === 'isElective') + 1;
  for (let r = 2; r <= lastRow; r += 1) {
    sheet.getCell(r, areaCol).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: [`'Áreas'!$A$2:$A$${areaLabels.length + 1}`],
      showErrorMessage: true,
      errorTitle: 'Área inválida',
      error: 'Elige un área de la lista.',
    };
    sheet.getCell(r, electiveCol).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Sí,No"'] };
  }

  return workbook.xlsx.writeBuffer();
};

module.exports = { parse, buildTemplate, SheetFormatError, MAX_ROWS, COLUMNS };
