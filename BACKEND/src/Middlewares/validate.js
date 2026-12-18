/**
 * Valida y NORMALIZA la entrada con esquemas zod. Lo que el esquema no declara
 * se descarta (allow-list), así ningún controller recibe campos no autorizados.
 * Resultado en `req.valid = { body, query, params }`.
 */
const validate = (schemas) => {
  const middleware = (req, res, next) => {
    req.valid = req.valid || {};
    for (const part of ['params', 'query', 'body']) {
      if (schemas[part]) {
        req.valid[part] = schemas[part].parse(req[part] ?? {});
      }
    }
    next();
  };
  // Lo lee swagger.js para documentar parámetros y cuerpo de cada ruta
  middleware.schemas = schemas;
  return middleware;
};

module.exports = validate;
