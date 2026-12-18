/**
 * Corre las pruebas de integración anotando una respuesta real por ruta y código, y guarda
 * en swagger-examples.json un ejemplo por cada uno. Luego `npm run swagger` los usa.
 *
 *   npm run swagger:examples
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const raw = path.join(os.tmpdir(), `ceis-openapi-${process.pid}.jsonl`);
const output = path.join(root, 'swagger-examples.json');

fs.rmSync(raw, { force: true });
const jest = spawnSync(process.execPath, [require.resolve('jest/bin/jest'), '--runInBand', 'tests/integration'], {
  cwd: root,
  env: { ...process.env, OPENAPI_EXAMPLES_FILE: raw },
  stdio: 'inherit',
});
if (jest.status !== 0) {
  console.error('Las pruebas fallaron: no se actualizan los ejemplos.');
  process.exit(jest.status ?? 1);
}

const { collectRoutes } = require('./openapi-routes');

const routes = collectRoutes();
/** La ruta documentada que atendió la petición: mismo método, misma plantilla y URL que encaja. */
const routeOf = ({ method, url, routePath }) =>
  routes.find((r) => r.method === method.toLowerCase() && r.routePath === routePath && r.pattern.test(url));

const examples = {};
for (const line of fs.readFileSync(raw, 'utf8').split('\n').filter(Boolean)) {
  const { status, contentType, body, ...request } = JSON.parse(line);
  const route = routeOf(request);
  if (!route) continue;
  const { key } = route;
  examples[key] = examples[key] || {};
  // El primero de cada código basta; uno con cuerpo gana a uno sin él
  const current = examples[key][status];
  if (!current || (current.body === undefined && body !== undefined)) examples[key][status] = { contentType, body };
}
fs.rmSync(raw, { force: true });

const sorted = Object.fromEntries(Object.keys(examples).sort().map((k) => [k, examples[k]]));
fs.writeFileSync(output, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`swagger-examples.json: ${Object.keys(sorted).length} rutas con ejemplos.`);
