const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

/** /news/:id → /news/{id}; sin barra final. */
const toOpenApiPath = (p) => p.replace(/:([A-Za-z0-9_]+)/g, '{$1}').replace(/\/+$/, '') || '/';

/**
 * Rutas de Express tal como se montan en src/Routes/index.js, con todos sus middlewares
 * (incluidos los `router.use` previos). Las usan swagger.js y scripts/swagger-examples.js.
 */
const collectRoutes = () => {
  const routerIndex = fs.readFileSync(path.join(root, 'src/Routes/index.js'), 'utf8');
  const mounts = [...routerIndex.matchAll(/router\.use\('([^']+)',\s*require\('\.\/([^']+)'\)\)/g)].map(([, mount, file]) => ({
    mount,
    router: require(path.join(root, 'src/Routes', file)),
  }));
  mounts.push({ mount: '', router: require(path.join(root, 'src/Routes')) });

  const routes = [];
  for (const { mount, router } of mounts) {
    const before = [];
    for (const layer of router.stack) {
      if (!layer.route) {
        if (layer.handle && !layer.handle.stack) before.push(layer.handle); // middleware, no subrouter
        continue;
      }
      const template = toOpenApiPath(`/api${mount}${layer.route.path}`);
      const pattern = new RegExp(`^${template.replace(/\{[^}]+\}/g, '[^/]+')}/?$`);
      const handlers = [...before, ...layer.route.stack.map((l) => l.handle)];
      for (const method of Object.keys(layer.route.methods)) {
        routes.push({ key: `${method} ${template}`, method, template, routePath: layer.route.path, pattern, handlers });
      }
    }
  }
  return routes;
};

module.exports = { collectRoutes, toOpenApiPath };
