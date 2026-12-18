/**
 * Genera swagger-output.json (OpenAPI 3) en dos pasos:
 *
 * 1. swagger-autogen recorre src/app.js y las rutas, y toma de cada controller sus
 *    anotaciones `#swagger` (tags, summary).
 * 2. Se completa cada operación leyendo las rutas de Express tal como se ejecutan:
 *    - parámetros, query y cuerpo salen de los esquemas zod de `validate(...)`;
 *    - sesión, permisos, archivos, límites de peticiones y honeypot, de sus middlewares;
 *    - las respuestas de error usan el esquema `Error` del errorHandler;
 *    - los ejemplos de respuesta son reales: los anota `npm run swagger:examples`
 *      a partir de las pruebas de integración (swagger-examples.json).
 *
 * Toda ruta de Express queda documentada aunque el autogenerador no la vea, y lo documentado
 * que no exista se quita. Avisa si alguna operación queda sin resumen o etiqueta.
 * El contrato completo vive en docs/API_CONTRACT.md.
 */
const fs = require('fs');
const path = require('path');
const { z } = require('zod');
const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0', autoBody: false });
const config = require('./src/Config');
const { collectRoutes, toOpenApiPath } = require('./scripts/openapi-routes');

const OUTPUT = path.join(__dirname, 'swagger-output.json');
const EXAMPLES = path.join(__dirname, 'swagger-examples.json');

const doc = {
  info: {
    title: 'CEIS HUB API',
    version: '2.0.0',
    description: [
      'API REST del Consejo Estudiantil de Ingeniería de Sistemas (Universidad de Cartagena).',
      '',
      '**Sesión:** el login deja el token en cookies `HttpOnly`; un cliente que no sea navegador puede enviarlo como',
      '`Authorization: Bearer <token>`. Las rutas con candado lo exigen.',
      '',
      '**Errores:** siempre `{ message, code?, fields?, details? }`; `message` está en español y se puede mostrar tal cual.',
      '`fields` trae el error de cada campo cuando la validación falla (422).',
      '',
      'Contrato completo en `docs/API_CONTRACT.md`.',
    ].join('\n'),
  },
  servers: [{ url: `http://localhost:${config.server.port}` }],
  tags: [
    { name: 'Health', description: 'Estado del servicio' },
    { name: 'Auth', description: 'Sesión, registro, recuperación de contraseña y perfil propio' },
    { name: 'Usuarios', description: 'Cuentas de la plataforma' },
    { name: 'Roles', description: 'Roles y su catálogo de permisos' },
    { name: 'Junta Directiva', description: 'Periodos, integrantes y representantes de semestre' },
    { name: 'Semilleros', description: 'Semilleros de investigación: tutores, integrantes, proyectos y postulaciones' },
    { name: 'Documentos', description: 'Gestión documental (almacenamiento local o Google Drive)' },
    { name: 'Noticias' },
    { name: 'Eventos', description: 'Eventos e inscripciones' },
    { name: 'Contacto', description: 'Formulario público y bandeja de mensajes' },
    { name: 'Archivos', description: 'Imágenes y adjuntos subidos desde el panel' },
    { name: 'Pensum', description: 'Versiones del plan de estudios y sus asignaturas' },
    { name: 'Guía de estudio', description: 'Tips por semestre y recursos de apoyo por asignatura' },
    { name: 'Sitio', description: 'Contenido editable de las páginas públicas, pie y recuerdos' },
    { name: 'Catálogos', description: 'Listas configurables: áreas, líneas, categorías y tipos' },
    { name: 'Reacciones', description: 'Me gusta y calificaciones del contenido público' },
    { name: 'Formularios', description: 'Formularios armados en el panel y publicados en Google Forms' },
    { name: 'Integraciones', description: 'Conexión con Google (Drive, Docs y Forms)' },
    { name: 'Dashboard', description: 'Resumen del panel según los permisos' },
    { name: 'Analítica', description: 'Visitas del sitio' },
    { name: 'Auditoría', description: 'Registro de acciones del panel' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', description: 'Mensaje en español, apto para mostrar al usuario' },
          code: { type: 'string', description: 'Código estable para el cliente (p. ej. VALIDATION_ERROR)' },
          fields: { type: 'object', additionalProperties: { type: 'string' }, description: 'Error de cada campo (422)' },
          details: { description: 'Información extra, p. ej. errores por fila de una importación' },
        },
      },
    },
  },
};

// Operaciones que swagger-autogen no asocia a un controller (grupos anidados o handlers en línea)
const FALLBACK = {
  'get /api/health': { tags: ['Health'], summary: 'Estado del servicio (no requiere sesión)' },
  'get /api/seedbeds/applications': { tags: ['Semilleros'], summary: 'Postulaciones a semilleros (un tutor ve las de los suyos), paginadas' },
  'patch /api/seedbeds/applications/{id}': { tags: ['Semilleros'], summary: 'Aprobar o rechazar una postulación' },
  'post /api/seedbeds/{id}/applications': { tags: ['Semilleros'], summary: 'Postularse a un semillero (público)' },
  'post /api/seedbeds/{id}/members': { tags: ['Semilleros'], summary: 'Añadir un integrante al semillero' },
  'delete /api/seedbeds/{id}/members/{memberId}': { tags: ['Semilleros'], summary: 'Quitar un integrante del semillero' },
  'post /api/seedbeds/{id}/projects': { tags: ['Semilleros'], summary: 'Añadir un proyecto al semillero' },
  'patch /api/seedbeds/{id}/projects/{projectId}': { tags: ['Semilleros'], summary: 'Editar un proyecto del semillero' },
  'delete /api/seedbeds/{id}/projects/{projectId}': { tags: ['Semilleros'], summary: 'Eliminar un proyecto del semillero' },
};

const STATUS_TEXT = {
  200: 'OK',
  201: 'Creado',
  204: 'Sin contenido',
  302: 'Redirección',
  400: 'Solicitud inválida (JSON mal formado, archivo inválido o formulario rechazado)',
  401: 'Sin sesión o sesión vencida',
  403: 'Sin permiso para esta acción, u origen no autorizado',
  404: 'No existe',
  409: 'Conflicto con datos existentes (duplicado o en uso)',
  413: 'Archivo o solicitud demasiado grande',
  422: 'Validación fallida: `fields` trae el error de cada campo',
  429: 'Demasiadas solicitudes; espera e inténtalo de nuevo',
  500: 'Error interno (no expone detalles)',
};

const ERROR_EXAMPLES = {
  400: { message: 'El cuerpo de la solicitud no es JSON válido.', code: 'INVALID_JSON' },
  401: { message: 'Debes iniciar sesión para continuar.', code: 'UNAUTHENTICATED' },
  403: { message: 'No tienes permisos para realizar esta acción.', code: 'FORBIDDEN' },
  404: { message: 'El recurso solicitado no existe.', code: 'NOT_FOUND' },
  409: { message: 'El registro ya existe o entra en conflicto con otro.', code: 'DUPLICATED' },
  413: { message: 'El archivo supera el tamaño máximo permitido.', code: 'FILE_TOO_LARGE' },
  422: { message: 'Revisa los campos del formulario.', code: 'VALIDATION_ERROR', fields: { title: 'El título es obligatorio' } },
  429: { message: 'Demasiadas solicitudes. Inténtalo de nuevo en unos minutos.', code: 'TOO_MANY_REQUESTS' },
  500: { message: 'Ocurrió un error inesperado. Inténtalo de nuevo.', code: 'INTERNAL_ERROR' },
};

/** zod pone ±MAX_SAFE_INTEGER en todo entero: no dice nada y ensucia la documentación. */
const withoutSafeIntegerBounds = (node) => {
  if (Array.isArray(node)) return node.map(withoutSafeIntegerBounds);
  if (!node || typeof node !== 'object') return node;
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if ((k === 'maximum' || k === 'minimum') && Math.abs(v) === Number.MAX_SAFE_INTEGER) continue;
    out[k] = withoutSafeIntegerBounds(v);
  }
  return out;
};

/** Esquema JSON de lo que el cliente ENVÍA (antes de coerciones y valores por defecto). */
const jsonSchema = (schema) => {
  const out = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any', target: 'openapi-3.0' });
  delete out.$schema;
  return withoutSafeIntegerBounds(out);
};

/** Esquema aproximado a partir de un ejemplo real, para que Swagger UI muestre la forma. */
const inferSchema = (value) => {
  if (value === null) return { nullable: true };
  if (Array.isArray(value)) return { type: 'array', items: value.length ? inferSchema(value[0]) : {} };
  if (typeof value === 'object') {
    return { type: 'object', properties: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, inferSchema(v)])) };
  }
  if (typeof value === 'number') return { type: Number.isInteger(value) ? 'integer' : 'number' };
  return { type: typeof value };
};

const errorResponse = (status, example) => ({
  description: STATUS_TEXT[status] || 'Error',
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: example || ERROR_EXAMPLES[status] } },
});

const enrich = (operation, key, handlers, examples) => {
  const mw = require('./src/Middlewares');
  const has = (fn) => handlers.includes(fn);
  const recorded = examples[key] || {};
  const notes = [];
  const errors = new Set([500]);

  if (!operation.tags?.length) operation.tags = FALLBACK[key]?.tags;
  if (!operation.summary) operation.summary = FALLBACK[key]?.summary;

  // Sesión
  if (has(mw.verifyJWT)) {
    operation.security = [{ bearerAuth: [] }];
    errors.add(401);
  } else if (has(mw.optionalAuth)) {
    operation.security = [{}, { bearerAuth: [] }];
    notes.push('**Sesión opcional:** con sesión la respuesta puede incluir más datos (p. ej. contenido no publicado).');
  } else {
    delete operation.security;
    notes.push('**Público:** no requiere sesión.');
  }

  // Permisos
  for (const handler of handlers.filter((h) => h.permissions)) {
    const { mode, keys } = handler.permissions;
    const list = keys.map((k) => `\`${k}\``).join(mode === 'all' ? ' y ' : ' o ');
    notes.push(`**Permiso:** ${list}${mode === 'any' && keys.length > 1 ? ' (basta uno)' : ''}.`);
    errors.add(401).add(403);
  }
  if (has(mw.verifyOrigin)) {
    notes.push('Con la sesión en cookie, exige un `Origin` autorizado (protección CSRF).');
    errors.add(403);
  }

  // Parámetros, query y cuerpo desde zod
  const schemas = handlers.filter((h) => h.schemas).map((h) => h.schemas);
  const parameters = [];
  let body;
  for (const s of schemas) {
    for (const where of ['params', 'query']) {
      if (!s[where]) continue;
      const json = jsonSchema(s[where]);
      for (const [name, schema] of Object.entries(json.properties || {})) {
        const { description, ...rest } = schema;
        parameters.push({
          name,
          in: where === 'params' ? 'path' : 'query',
          required: where === 'params' || (json.required || []).includes(name),
          ...(description ? { description } : {}),
          schema: rest,
        });
      }
    }
    if (s.body) body = jsonSchema(s.body);
  }
  // Los de ruta que zod no declara también existen
  for (const [, name] of key.matchAll(/\{([^}]+)\}/g)) {
    if (!parameters.some((p) => p.in === 'path' && p.name === name)) parameters.push({ name, in: 'path', required: true, schema: { type: 'string' } });
  }
  if (parameters.length) operation.parameters = parameters;
  else delete operation.parameters;
  if (schemas.length) errors.add(422);
  if (parameters.some((p) => p.in === 'path')) errors.add(404);

  if (has(mw.honeypot)) {
    notes.push('Lleva el campo oculto `website`, que debe ir vacío: si llega con valor se rechaza como bot (400).');
    errors.add(400);
    if (body?.properties) body.properties.website = { type: 'string', description: 'Honeypot: dejar vacío', maxLength: 0 };
  }

  if (has(mw.singleFile)) {
    const properties = { file: { type: 'string', format: 'binary', description: 'Archivo (campo `file`)' }, ...(body?.properties || {}) };
    operation.requestBody = {
      required: true,
      content: { 'multipart/form-data': { schema: { type: 'object', required: ['file', ...(body?.required || [])], properties } } },
    };
    notes.push(`Sube un solo archivo en el campo \`file\` (máx. ${Math.round(config.storage.maxUploadBytes / 1024 / 1024)} MB).`);
    errors.add(400).add(413);
  } else if (body) {
    operation.requestBody = { required: true, content: { 'application/json': { schema: body } } };
  } else {
    delete operation.requestBody;
  }

  const limiters = ['publicWriteLimiter', 'backgroundLimiter', 'uploadLimiter', 'passwordLimiter', 'reactionLimiter'];
  if (limiters.some((name) => has(mw[name]))) {
    notes.push('Tiene límite de solicitudes por ventana de tiempo (429 al superarlo).');
    errors.add(429);
  }
  if (['post ', 'put ', 'patch '].some((m) => key.startsWith(m)) && schemas.length) errors.add(409);

  // Éxito: lo que conoce el autogenerador o salió en las pruebas; más los errores posibles
  const responses = {};
  const successCodes = new Set(
    [...Object.keys(operation.responses || {}), ...Object.keys(recorded)].map(Number).filter((c) => c >= 200 && c < 400)
  );
  if (!successCodes.size) successCodes.add(key.startsWith('post ') ? 201 : 200);
  for (const code of [...successCodes].sort()) {
    const sample = recorded[code];
    const response = { description: STATUS_TEXT[code] || 'OK' };
    if (sample?.body !== undefined) {
      response.content = { 'application/json': { schema: inferSchema(sample.body), example: sample.body } };
    } else if (code !== 204 && sample?.contentType && !sample.contentType.includes('json')) {
      response.description = `Archivo (en las pruebas: ${sample.contentType.split(';')[0]}; el tipo depende del archivo)`;
      response.content = { 'application/octet-stream': { schema: { type: 'string', format: 'binary' } } };
    }
    responses[code] = response;
  }
  for (const code of Object.keys(recorded).map(Number).filter((c) => c >= 400)) errors.add(code);
  for (const code of [...errors].sort()) responses[code] = errorResponse(code, recorded[code]?.body);
  operation.responses = responses;

  operation.description = [...new Set([operation.description, ...notes].filter(Boolean))].join('\n\n');
};

const build = async () => {
  await swaggerAutogen(OUTPUT, ['./src/app.js'], doc);
  const spec = JSON.parse(fs.readFileSync(OUTPUT, 'utf8'));
  const examples = fs.existsSync(EXAMPLES) ? JSON.parse(fs.readFileSync(EXAMPLES, 'utf8')) : {};

  // Rutas normalizadas (/api/news/ → /api/news)
  const paths = {};
  for (const [p, ops] of Object.entries(spec.paths)) {
    const clean = toOpenApiPath(p);
    paths[clean] = { ...(paths[clean] || {}), ...ops };
  }

  const routes = collectRoutes();
  const keys = new Set(routes.map((r) => r.key));
  const documented = new Set(Object.entries(paths).flatMap(([p, ops]) => Object.keys(ops).map((m) => `${m} ${p}`)));
  const missing = routes.filter((r) => !documented.has(r.key)).map((r) => r.key);
  const extra = [...documented].filter((k) => !keys.has(k));

  for (const { key, handlers } of routes) {
    const [method, p] = key.split(' ');
    paths[p] = paths[p] || {};
    paths[p][method] = paths[p][method] || {};
    enrich(paths[p][method], key, handlers, examples);
  }
  for (const k of extra) {
    const [method, p] = k.split(' ');
    delete paths[p][method];
  }

  spec.paths = Object.fromEntries(Object.entries(paths).filter(([, ops]) => Object.keys(ops).length).sort(([a], [b]) => a.localeCompare(b)));
  spec.tags = doc.tags;
  spec.components = { ...spec.components, ...doc.components };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(spec, null, 2)}\n`);

  const operations = Object.values(spec.paths).flatMap((ops) => Object.values(ops));
  const incomplete = operations.filter((o) => !o.summary || !o.tags?.length).length;
  const withExample = routes.filter((r) => Object.keys(examples[r.key] || {}).some((c) => c < 400)).length;
  console.log(`Swagger: ${operations.length} operaciones de ${routes.length} rutas de Express · ${withExample} con ejemplo real de respuesta.`);
  if (missing.length) console.log(`Añadidas desde Express (el autogenerador no las vio): ${missing.join(', ')}`);
  if (extra.length) console.log(`Quitadas (no existen en Express): ${extra.join(', ')}`);
  // Aviso, no error: `npm run dev` regenera Swagger antes de arrancar y no debe impedirlo
  if (incomplete) console.warn(`Aviso: ${incomplete} operaciones sin resumen o etiqueta; añade #swagger.summary en su controller.`);
};

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
