/**
 * Error de dominio con la forma que espera el frontend:
 * { message, code?, fields? } — `message` siempre en español y apto para el usuario.
 * Los services lanzan AppError; el errorHandler lo traduce a la respuesta HTTP.
 */
class AppError extends Error {
  constructor(status, message, code, fields, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.fields = fields;
    /** Información estructurada extra (p. ej. errores por fila de una importación). */
    this.details = details;
  }

  toJSON() {
    const body = { message: this.message };
    if (this.code) body.code = this.code;
    if (this.fields) body.fields = this.fields;
    if (this.details) body.details = this.details;
    return body;
  }

  static badRequest(message, code, fields) {
    return new AppError(400, message, code, fields);
  }

  static unauthorized(message = 'Tu sesión expiró. Inicia sesión nuevamente.', code = 'UNAUTHENTICATED') {
    return new AppError(401, message, code);
  }

  static forbidden(message = 'No tienes permisos para realizar esta acción.', code = 'FORBIDDEN') {
    return new AppError(403, message, code);
  }

  static notFound(message = 'El recurso solicitado no existe.', code = 'NOT_FOUND') {
    return new AppError(404, message, code);
  }

  static conflict(message, code, fields) {
    return new AppError(409, message, code, fields);
  }

  static validation(fields, message = 'Revisa los campos del formulario.') {
    return new AppError(422, message, 'VALIDATION_ERROR', fields);
  }
}

module.exports = AppError;
