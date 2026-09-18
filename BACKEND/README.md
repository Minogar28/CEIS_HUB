# CEIS HUB — Backend

API REST del proyecto CEIS HUB. Construida con **Node.js + Express 5** y **Sequelize** sobre **PostgreSQL**, con arquitectura por capas y enfoque **multi-empresa** (todos los registros llevan `id_empresa`).

## Stack

- **Express 5** — servidor HTTP y middleware
- **Sequelize 6** — ORM (driver `pg`)
- **PostgreSQL** — base de datos (schema `seguridad`)
- **swagger-autogen + swagger-ui-express** — documentación OpenAPI 3 automática
- **nodemon** — recarga en desarrollo
- **dotenv** — variables de entorno

## Estructura

```
src/
├── Config/           # Config por entorno (dev / production), lee .env
├── Database/
│   └── postgres/
│       └── sequelize.js   # Instancia única de Sequelize + connect/isConnected
├── Models/           # Modelos Sequelize (schema seguridad)
│   ├── Usuario/  Rol/  Permiso/  Modulo/
│   └── UsuarioRol/  RolPermiso/  RolModulo/
├── Repositories/     # Acceso a datos: create, findAll, findById, update, remove
├── Controllers/      # Handlers HTTP (un archivo por método del repositorio)
├── Routes/           # Definición de endpoints bajo /api
├── Middlewares/
├── Services/
├── app.js            # Express app: swagger, CORS, json, routes, error handler
└── index.js          # Entry point: conecta BD y levanta el servidor
swagger.js            # Generador de documentación (swagger-autogen)
```

**Convención por modelo:** `Models/<Modelo>/index.js` (definición), `Repositories/<Modelo>/index.js` (métodos), `Controllers/<Modelo>/{create,find,update,delete,index}.js` (un handler por método).

## Modelos (schema `seguridad`)

| Modelo | Tabla | Descripción |
|---|---|---|
| `Usuario` | `usuarios` | Usuarios del sistema |
| `Rol` | `roles` | Roles por empresa |
| `Permiso` | `permisos` | Catálogo de permisos |
| `Modulo` | `modulos` | Módulos/menú (jerárquico, `parent_id`) |
| `UsuarioRol` | `usuario_rol` | Asignación usuario↔rol |
| `RolPermiso` | `rol_permiso` | Asignación rol↔permiso |
| `RolModulo` | `rol_modulo` | Asignación rol↔módulo |

**Campos transversales:** `id_empresa` (multi-empresa, `null` = global), `usuario_creacion`, `usuario_actualizacion`, `fecha_creacion`, `fecha_actualizacion`, y flag de estado (`activo` / `estado` / `estado_activo`).

## Endpoints

CRUD bajo `/api` con el mismo patrón (`GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`):

- `/api/usuarios` · `/api/roles` · `/api/permisos` · `/api/modulos`
- `/api/usuario-rol` · `/api/rol-permiso` · `/api/rol-modulo`

Los `GET` de lista aceptan filtros por query (`id_empresa`, `activo`, `usuario_id`, `rol_id`, etc.). `DELETE` es **borrado lógico** (marca el flag de estado en `false`).

## Documentación

Swagger UI en **`http://localhost:8090/swagger`**. Se regenera automáticamente al arrancar en dev; manualmente con `npm run swagger`.

## Variables de entorno (`.env`)

```env
NODE_ENV=dev
PORT=8090
DB_HOST=localhost
DB_PORT=5433
DB_NAME=CEISHUB
DB_USER=postgres
DB_PASSWORD=...
DB_SCHEMA=seguridad

# Sincronizacion de modelos: false | true | alter | force
# true  = crea tablas faltantes | alter = actualiza columnas | force = recrea todo
DB_SYNC=false

# CORS (opcional, separados por coma)
CORS_ORIGIN=http://localhost:5175
CORS_METHODS=GET,POST,PUT,DELETE,OPTIONS
CORS_ALLOWED_HEADERS=Content-Type,Authorization
```

## Scripts

```bash
npm install
npm start        # desarrollo: nodemon + regenera swagger + arranca (watch src/)
npm run swagger  # solo regenerar swagger-output.json
```

## Pendientes / notas

- El DDL original no incluye `id_empresa`, `estado_activo`, `fecha_actualizacion`, `usuario_creacion`, `usuario_actualizacion` en todas las tablas — requieren `ALTER TABLE` en la BD.
- `password_hash` se persiste tal cual llega en el body; pendiente integrar hashing (bcrypt) en el flujo de auth.
