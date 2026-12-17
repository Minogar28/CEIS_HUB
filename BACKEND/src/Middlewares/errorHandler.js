const { ZodError } = require('zod');
const { UniqueConstraintError, ForeignKeyConstraintError, ValidationError } = require('sequelize');
const multer = require('multer');
const AppError = require('../Shared/errors/AppError');
const logger = require('../Shared/logger');

const zodToFields = (error) =>
  error.issues.reduce((fields, issue) => {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
    return fields;
  }, {});

/** 404 para cualquier ruta de /api no registrada. */
const notFound = (req, res) => {
  res.status(404).json({ message: 'El recurso solicitado no existe.', code: 'ROUTE_NOT_FOUND' });
};

/**
 * Traduce cualquier error a la forma { message, code?, fields? }.
 * Un 500 nunca expone el mensaje ni el stack internos.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (error, req, res, next) => {
  if (error instanceof AppError) return res.status(error.status).json(error.toJSON());

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: 'Revisa los campos del formulario.',
      code: 'VALIDATION_ERROR',
      fields: zodToFields(error),
    });
  }

  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({ message: 'El registro ya existe o entra en conflicto con otro.', code: 'DUPLICATED' });
  }
  if (error instanceof ForeignKeyConstraintError) {
    return res.status(409).json({ message: 'El registro está relacionado con otros datos.', code: 'IN_USE' });
  }
  if (error instanceof ValidationError) {
    return res.status(422).json({ message: 'Revisa los campos del formulario.', code: 'VALIDATION_ERROR' });
  }

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: 'El archivo supera el tamaño máximo permitido.', code: 'FILE_TOO_LARGE' });
    }
    return res.status(400).json({ message: 'La carga del archivo no es válida.', code: 'INVALID_UPLOAD' });
  }

  // JSON mal formado en el body
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la solicitud no es JSON válido.', code: 'INVALID_JSON' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'La solicitud es demasiado grande.', code: 'PAYLOAD_TOO_LARGE' });
  }

  logger.error(`${req.method} ${req.originalUrl} ${error.message}`, { stack: error.stack });
  return res.status(500).json({ message: 'Ocurrió un error en el servidor. Inténtalo más tarde.' });
};

module.exports = { errorHandler, notFound };
