const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0' });
const config = require('./src/Config');

const doc = {
  info: {
    title: 'CEIS HUB API',
    version: '1.0.0',
    description: 'Documentación automática de la API',
  },
  servers: [
    { url: `http://localhost:${config.server.port}/api` },
  ],
  components: {
    schemas: {
      Usuario: {
        type: 'object',
        properties: {
          nombre_usuario: { type: 'string', example: 'jperez' },
          email: { type: 'string', example: 'jperez@mail.com' },
          password_hash: { type: 'string', example: 'hash' },
          nombres: { type: 'string', example: 'Juan' },
          apellidos: { type: 'string', example: 'Pérez' },
          tipo_identificacion: { type: 'string', example: 'CC' },
          numero_identificacion: { type: 'string', example: '123456' },
          telefono: { type: 'string', example: '3001234567' },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
      Rol: {
        type: 'object',
        properties: {
          nombre: { type: 'string', example: 'Administrador' },
          descripcion: { type: 'string', example: 'Acceso total' },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
      Permiso: {
        type: 'object',
        properties: {
          nombre: { type: 'string', example: 'Crear usuario' },
          codigo: { type: 'string', example: 'USR_CREATE' },
          descripcion: { type: 'string', example: 'Permite crear usuarios' },
          modulo: { type: 'string', example: 'usuarios' },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
      Modulo: {
        type: 'object',
        properties: {
          nombre_modulo: { type: 'string', example: 'Seguridad' },
          parent_id: { type: 'integer', example: null },
          tipo: { type: 'string', enum: ['item', 'parent'], example: 'parent' },
          ruta: { type: 'string', example: '/seguridad' },
          icono: { type: 'string', example: 'fa-lock' },
          orden: { type: 'integer', example: 1 },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
      UsuarioRol: {
        type: 'object',
        properties: {
          usuario_id: { type: 'integer', example: 1 },
          rol_id: { type: 'integer', example: 1 },
          asignado_por: { type: 'integer', example: 1 },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
      RolPermiso: {
        type: 'object',
        properties: {
          rol_id: { type: 'integer', example: 1 },
          permiso_id: { type: 'integer', example: 1 },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
      RolModulo: {
        type: 'object',
        properties: {
          rol_id: { type: 'integer', example: 1 },
          modulo_id: { type: 'integer', example: 1 },
          id_empresa: { type: 'integer', example: 1 },
        },
      },
    },
  },
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./src/app.js'];

swaggerAutogen(outputFile, endpointsFiles, doc);
