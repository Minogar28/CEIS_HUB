const fs = require('fs');
const express = require('express');

const SECRET_KEYS = /token|password|secret|clave/i;
const MAX_ITEMS = 2;
const MAX_TEXT = 240;

/** Recorta arrays y textos largos y oculta secretos: el ejemplo solo ilustra la forma. */
const trim = (value, key = '') => {
  if (SECRET_KEYS.test(key) && typeof value === 'string') return '***';
  if (Array.isArray(value)) return value.slice(0, MAX_ITEMS).map((v) => trim(v));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, trim(v, k)]));
  if (typeof value === 'string') {
    // JWT y parámetros firmados (state, token, signature) nunca salen en un ejemplo
    const clean = value.replace(/eyJ[\w-]+\.[\w-]+\.[\w-]*/g, '<jwt>').replace(/([?&](?:state|token|signature|sig|code)=)[^&#]+/g, '$1***');
    return clean.length > MAX_TEXT ? `${clean.slice(0, MAX_TEXT)}…` : clean;
  }
  return value;
};

/**
 * Envuelve la app para anotar, por ruta y código, una respuesta real de las pruebas de
 * integración. scripts/swagger-examples.js las convierte en los ejemplos de Swagger.
 * Solo se activa con OPENAPI_EXAMPLES_FILE.
 */
module.exports = (app, file) => {
  const wrapper = express();
  wrapper.use((req, res, next) => {
    const record = (body) => {
      if (!req.route) return; // 404 de ruta inexistente o rechazo antes de llegar a una ruta
      // baseUrl ya no sirve: en un handler asíncrono Express lo restaura antes de responder
      const line = { method: req.method, url: req.originalUrl.split('?')[0], routePath: req.route.path, status: res.statusCode, contentType: res.get('Content-Type') || null };
      if (body !== undefined) line.body = trim(body);
      fs.appendFileSync(file, `${JSON.stringify(line)}\n`);
    };
    const json = res.json.bind(res);
    res.json = (body) => {
      record(body);
      return json(body);
    };
    res.on('finish', () => {
      // Lo que no pasó por res.json: 204, descargas, redirecciones
      if (!res.get('Content-Type')?.includes('application/json')) record(undefined);
    });
    next();
  });
  wrapper.use(app);
  return wrapper;
};
