const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0', autoBody: false });
const config = require('./src/Config');

/**
 * Genera swagger-output.json a partir de las rutas (src/Routes/*.routes.js) y de las
 * anotaciones `#swagger` de cada controller. El contrato completo vive en docs/API_CONTRACT.md.
 */
const doc = {
  info: {
    title: 'CEIS HUB API',
    version: '2.0.0',
    description: 'API REST del Consejo Estudiantil de Ingeniería de Sistemas. Ver docs/API_CONTRACT.md.',
  },
  servers: [{ url: `http://localhost:${config.server.port}` }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
};

swaggerAutogen('./swagger-output.json', ['./src/app.js'], doc);
